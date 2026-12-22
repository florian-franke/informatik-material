package de.franke.sitzplan

import android.util.AtomicFile
import java.io.File

class Repository(private val file: File) {
    private val atomic = AtomicFile(file)
    var state: AppState? = null; private set
    private var session: VaultSession? = null
    private var undoState: AppState? = null
    private var undoRevision: Long = -1
    private var undoUntil: Long = 0
    @Synchronized fun exists(): Boolean = file.exists() || File(file.path + ".bak").exists()
    @Synchronized fun unlock(password: CharArray) {
        val result = Crypto.open(atomic.openRead().use { it.readBytes() }, password)
        session?.close(); session = result.first; state = result.second
    }
    @Synchronized fun create(password: CharArray) {
        require(!exists()) { "Es existiert bereits ein Datenbestand." }
        val next = Crypto.create(password)
        try { write(next.seal(AppState())); session = next; state = AppState() } catch (e: Exception) { next.close(); throw e }
    }
    private fun write(bytes: ByteArray) {
        file.parentFile?.mkdirs()
        val stream = atomic.startWrite()
        try { stream.write(bytes); atomic.finishWrite(stream) } catch (e: Exception) { atomic.failWrite(stream); throw e }
    }
    @Synchronized fun update(undoable: Boolean = false, action: (AppState) -> Unit) {
        val current = state ?: error("Bitte entsperren.")
        val candidate = Codec.copy(current)
        action(candidate); candidate.revision = current.revision + 1
        Codec.validate(candidate)
        write((session ?: error("Bitte entsperren.")).seal(candidate))
        if (undoable) { undoState = current; undoRevision = candidate.revision; undoUntil = now() + 10_000 } else clearUndo()
        state = candidate
    }
    @Synchronized fun canUndo(): Boolean = undoState != null && state?.revision == undoRevision && now() <= undoUntil
    @Synchronized fun undo() {
        require(canUndo()) { "Rückgängig ist nach weiteren Änderungen oder nach zehn Sekunden nicht mehr möglich." }
        val previous = undoState!!; previous.revision = state!!.revision + 1
        write(session!!.seal(previous)); state = previous; clearUndo()
    }
    private fun clearUndo() { undoState = null; undoRevision = -1; undoUntil = 0 }
    @Synchronized fun changePassword(password: CharArray) {
        val s = session ?: error("Bitte entsperren.")
        val old = s.envelope
        try { s.envelope = s.changePassword(password); write(s.seal(state!!)) } catch (e: Exception) { s.envelope = old; throw e }
    }
    @Synchronized fun restore(imported: AppState) {
        val next = Codec.copy(imported); next.revision = (state?.revision ?: 0) + 1
        write((session ?: error("Bitte entsperren.")).seal(next)); state = next; clearUndo()
    }
    @Synchronized fun lock() { state = null; session?.close(); session = null; clearUndo() }
    @Synchronized fun reset() { lock(); atomic.delete() }
}
