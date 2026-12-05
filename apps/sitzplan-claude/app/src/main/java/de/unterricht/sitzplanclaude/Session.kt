package de.unterricht.sitzplanclaude

import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * Entsperrte Sitzung – existiert nur im Arbeitsspeicher des laufenden Prozesses.
 * Bildschirm aus, Ruhemodus oder Hintergrund sperren nicht; erst „Sperren“ oder ein Prozessneustart.
 * Es wird nichts davon auf den Datenträger geschrieben.
 */
object Session {
    @Volatile var dek: ByteArray? = null
    @Volatile var lastUnlockMs: Long = 0

    /** Ein einziger Arbeitsthread: Speichern, Sperren, Entsperren und Sicherungen laufen strikt nacheinander. */
    val io: ExecutorService = Executors.newSingleThreadExecutor { r -> Thread(r, "sitzplan-io") }

    fun clear() {
        dek?.fill(0)
        dek = null
    }
}
