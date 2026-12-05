package de.unterricht.sitzplanclaude

import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

/**
 * Kryptografie ohne Android-Abhängigkeiten (dadurch auf der JVM testbar).
 *
 * Kryptografieformat 1:
 *  - Datenschlüssel (DEK): 32 zufällige Bytes, verschlüsselt alle gespeicherten Daten mit AES-256-GCM.
 *  - Schlüsselableitung: PBKDF2-HMAC-SHA256, individuelles 16-Byte-Salt, Iterationszahl wird mitgespeichert.
 *  - Der DEK wird mit dem abgeleiteten Schlüssel (KEK) per AES-256-GCM „eingepackt“.
 *  - Sicherungsdateien verwenden bei jedem Export frisches Salt und frischen IV.
 */
object CryptoBox {
    const val CRYPTO_FORMAT = 1
    const val KDF = "PBKDF2WithHmacSHA256"
    /** Standard für das Tablet; auf dem Zielgerät zu messen (siehe TECHNIK.md). */
    const val DEFAULT_ITERATIONS = 310_000
    const val MIN_ITERATIONS = 10_000
    const val MAX_ITERATIONS = 5_000_000
    const val BACKUP_MIN_PASSWORD = 8
    const val BACKUP_MAGIC = "SITZPLAN-CLAUDE-BACKUP"

    private const val GCM_TAG_BITS = 128
    private const val IV_LEN = 12
    private const val SALT_LEN = 16
    private const val KEY_LEN = 32
    private val AAD_VAULT = "sitzplan-claude-vault-v1".toByteArray(Charsets.UTF_8)
    private val AAD_DATA = "sitzplan-claude-data-v1".toByteArray(Charsets.UTF_8)
    private val DATA_MAGIC = byteArrayOf('S'.code.toByte(), 'P'.code.toByte(), 'C'.code.toByte(), '1'.code.toByte())

    private val rnd = SecureRandom()

    class WrongPasswordException : Exception("Das Passwort ist nicht korrekt.")
    class FormatException(msg: String) : Exception(msg)

    fun random(n: Int): ByteArray = ByteArray(n).also { rnd.nextBytes(it) }
    fun newDataKey(): ByteArray = random(KEY_LEN)

    fun deriveKey(password: CharArray, salt: ByteArray, iterations: Int): ByteArray {
        require(password.isNotEmpty()) { "Leeres Passwort" }
        require(iterations in MIN_ITERATIONS..MAX_ITERATIONS) { "Unzulässige Iterationszahl" }
        val spec = PBEKeySpec(password, salt, iterations, KEY_LEN * 8)
        try {
            return SecretKeyFactory.getInstance(KDF).generateSecret(spec).encoded
        } finally {
            spec.clearPassword()
        }
    }

    private fun gcm(mode: Int, key: ByteArray, iv: ByteArray, aad: ByteArray, input: ByteArray): ByteArray {
        val c = Cipher.getInstance("AES/GCM/NoPadding")
        c.init(mode, SecretKeySpec(key, "AES"), GCMParameterSpec(GCM_TAG_BITS, iv))
        c.updateAAD(aad)
        return c.doFinal(input)
    }

    // ------------------------------------------------------------------ Tresor (eingepackter DEK)

    data class Vault(val iterations: Int, val salt: ByteArray, val iv: ByteArray, val wrapped: ByteArray) {
        fun serialize(): String = buildString {
            append("format=").append(CRYPTO_FORMAT).append('\n')
            append("kdf=").append(KDF).append('\n')
            append("iterations=").append(iterations).append('\n')
            append("salt=").append(b64(salt)).append('\n')
            append("iv=").append(b64(iv)).append('\n')
            append("wrappedKey=").append(b64(wrapped)).append('\n')
        }

        companion object {
            fun parse(text: String): Vault {
                val m = kv(text)
                if (m["format"] != CRYPTO_FORMAT.toString()) throw FormatException("Unbekanntes Schlüsselformat")
                if (m["kdf"] != KDF) throw FormatException("Unbekannte Schlüsselableitung")
                val it = m["iterations"]?.toIntOrNull() ?: throw FormatException("Iterationszahl fehlt")
                if (it !in MIN_ITERATIONS..MAX_ITERATIONS) throw FormatException("Unzulässige Iterationszahl")
                return Vault(it, unb64(m["salt"]), unb64(m["iv"]), unb64(m["wrappedKey"]))
            }
        }
    }

    fun wrapKey(dek: ByteArray, password: CharArray, iterations: Int = DEFAULT_ITERATIONS): Vault {
        val salt = random(SALT_LEN)
        val iv = random(IV_LEN)
        val kek = deriveKey(password, salt, iterations)
        try {
            return Vault(iterations, salt, iv, gcm(Cipher.ENCRYPT_MODE, kek, iv, AAD_VAULT, dek))
        } finally {
            kek.fill(0)
        }
    }

    fun unwrapKey(v: Vault, password: CharArray): ByteArray {
        val kek = deriveKey(password, v.salt, v.iterations)
        try {
            return gcm(Cipher.DECRYPT_MODE, kek, v.iv, AAD_VAULT, v.wrapped)
        } catch (e: javax.crypto.AEADBadTagException) {
            throw WrongPasswordException()
        } finally {
            kek.fill(0)
        }
    }

    // ------------------------------------------------------------------ Datenbestand

    fun encryptData(dek: ByteArray, plain: ByteArray): ByteArray {
        val iv = random(IV_LEN)
        val ct = gcm(Cipher.ENCRYPT_MODE, dek, iv, AAD_DATA, plain)
        return DATA_MAGIC + iv + ct
    }

    fun decryptData(dek: ByteArray, blob: ByteArray): ByteArray {
        if (blob.size < DATA_MAGIC.size + IV_LEN + 16 || !blob.copyOfRange(0, 4).contentEquals(DATA_MAGIC)) {
            throw FormatException("Die Datendatei hat ein unbekanntes Format.")
        }
        val iv = blob.copyOfRange(4, 4 + IV_LEN)
        try {
            return gcm(Cipher.DECRYPT_MODE, dek, iv, AAD_DATA, blob.copyOfRange(4 + IV_LEN, blob.size))
        } catch (e: javax.crypto.AEADBadTagException) {
            throw FormatException("Die Datendatei ist beschädigt oder wurde verändert.")
        }
    }

    // ------------------------------------------------------------------ Sicherungsdatei (.sitzplan)

    /** Textformat: Kopfzeilen (als zusätzliche authentifizierte Daten geschützt) und die Base64-Nutzlast. */
    fun encryptBackup(plain: ByteArray, password: CharArray, iterations: Int = DEFAULT_ITERATIONS): ByteArray {
        if (password.size < BACKUP_MIN_PASSWORD) throw IllegalArgumentException("Das Sicherungspasswort braucht mindestens $BACKUP_MIN_PASSWORD Zeichen.")
        val salt = random(SALT_LEN)
        val iv = random(IV_LEN)
        val header = buildString {
            append(BACKUP_MAGIC).append('\n')
            append("cryptoFormat=").append(CRYPTO_FORMAT).append('\n')
            append("kdf=").append(KDF).append('\n')
            append("iterations=").append(iterations).append('\n')
            append("salt=").append(b64(salt)).append('\n')
            append("iv=").append(b64(iv)).append('\n')
        }
        val key = deriveKey(password, salt, iterations)
        try {
            val ct = gcm(Cipher.ENCRYPT_MODE, key, iv, header.toByteArray(Charsets.UTF_8), plain)
            return (header + "data=" + b64(ct) + "\n").toByteArray(Charsets.UTF_8)
        } finally {
            key.fill(0)
        }
    }

    /** Prüft nur den Kopf, ohne Passwort – damit vor der Passwortabfrage klar ist, ob es eine Sicherung ist. */
    fun checkBackupHeader(file: ByteArray) {
        parseBackup(file)
    }

    private class ParsedBackup(val header: String, val iterations: Int, val salt: ByteArray, val iv: ByteArray, val data: ByteArray)

    private fun parseBackup(file: ByteArray): ParsedBackup {
        val text = String(file, Charsets.UTF_8)
        if (!text.startsWith(BACKUP_MAGIC + "\n")) throw FormatException("Diese Datei ist keine Sicherung von Sitzplan Claude.")
        val idx = text.indexOf("\ndata=")
        if (idx < 0) throw FormatException("Die Sicherung ist unvollständig.")
        val header = text.substring(0, idx + 1)
        val m = kv(header)
        val fmt = m["cryptoFormat"]?.toIntOrNull() ?: throw FormatException("Formatversion fehlt.")
        if (fmt > CRYPTO_FORMAT) throw FormatException("Die Sicherung stammt aus einer neueren App-Version (Format $fmt).")
        if (fmt != CRYPTO_FORMAT) throw FormatException("Unbekanntes Sicherungsformat $fmt.")
        if (m["kdf"] != KDF) throw FormatException("Unbekannte Schlüsselableitung.")
        val it = m["iterations"]?.toIntOrNull() ?: throw FormatException("Iterationszahl fehlt.")
        if (it !in MIN_ITERATIONS..MAX_ITERATIONS) throw FormatException("Unzulässige Iterationszahl.")
        val dataLine = text.substring(idx + 6).trimEnd('\n', '\r', ' ')
        return ParsedBackup(header, it, unb64(m["salt"]), unb64(m["iv"]), unb64(dataLine))
    }

    fun decryptBackup(file: ByteArray, password: CharArray): ByteArray {
        val p = parseBackup(file)
        val key = deriveKey(password, p.salt, p.iterations)
        try {
            return gcm(Cipher.DECRYPT_MODE, key, p.iv, p.header.toByteArray(Charsets.UTF_8), p.data)
        } catch (e: javax.crypto.AEADBadTagException) {
            throw WrongPasswordException()
        } finally {
            key.fill(0)
        }
    }

    // ------------------------------------------------------------------ Hilfen

    fun b64(b: ByteArray): String = Base64.getEncoder().encodeToString(b)
    fun unb64(s: String?): ByteArray {
        if (s.isNullOrEmpty()) throw FormatException("Pflichtfeld fehlt.")
        try {
            return Base64.getDecoder().decode(s.trim())
        } catch (e: IllegalArgumentException) {
            throw FormatException("Ungültige Kodierung.")
        }
    }

    fun kv(text: String): Map<String, String> {
        val m = HashMap<String, String>()
        for (line in text.split('\n')) {
            val i = line.indexOf('=')
            if (i > 0) m[line.substring(0, i).trim()] = line.substring(i + 1).trim()
        }
        return m
    }
}
