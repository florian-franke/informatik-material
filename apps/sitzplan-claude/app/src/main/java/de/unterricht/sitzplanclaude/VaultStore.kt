package de.unterricht.sitzplanclaude

import java.io.File
import java.io.FileOutputStream
import java.nio.file.Files
import java.nio.file.StandardCopyOption

/**
 * Dateien im privaten App-Speicher (filesDir/vault):
 *  - key.properties: eingepackter Datenschlüssel (Salt, IV, Iterationen) – kein Klartextschlüssel
 *  - data.bin: verschlüsselter Datenbestand (AES-256-GCM)
 * Jede Schreiboperation erfolgt atomar: temporäre Datei, fsync, Umbenennen.
 */
class VaultStore(baseDir: File) {
    private val dir = File(baseDir, "vault")
    private val keyFile = File(dir, "key.properties")
    private val dataFile = File(dir, "data.bin")

    fun isSetUp(): Boolean = keyFile.isFile

    fun readVault(): CryptoBox.Vault = CryptoBox.Vault.parse(keyFile.readText(Charsets.UTF_8))

    fun writeVault(v: CryptoBox.Vault) = atomicWrite(keyFile, v.serialize().toByteArray(Charsets.UTF_8))

    fun hasData(): Boolean = dataFile.isFile

    fun readData(dek: ByteArray): String? {
        if (!dataFile.isFile) return null
        return String(CryptoBox.decryptData(dek, dataFile.readBytes()), Charsets.UTF_8)
    }

    fun writeData(dek: ByteArray, json: String) {
        atomicWrite(dataFile, CryptoBox.encryptData(dek, json.toByteArray(Charsets.UTF_8)))
    }

    /** Neubeginn nach vergessenem Passwort: alle verschlüsselten Dateien entfernen. */
    fun wipe() {
        dir.listFiles()?.forEach { it.delete() }
    }

    private fun atomicWrite(target: File, bytes: ByteArray) {
        if (!dir.isDirectory && !dir.mkdirs()) throw java.io.IOException("Speicherordner nicht verfügbar")
        val tmp = File(dir, target.name + ".tmp")
        FileOutputStream(tmp).use { out ->
            out.write(bytes)
            out.flush()
            out.fd.sync()
        }
        try {
            // Atomares Ersetzen: entweder die alte oder die neue Datei ist vollständig vorhanden
            Files.move(tmp.toPath(), target.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE)
        } catch (e: java.io.IOException) {
            tmp.delete()
            throw java.io.IOException("Speichern fehlgeschlagen", e)
        }
    }
}
