package de.unterricht.sitzplanclaude

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test
import java.io.File
import java.nio.file.Files

class CryptoBoxTest {
    private val fast = CryptoBox.MIN_ITERATIONS

    @Test
    fun wrapAndUnwrapWithOneCharacterPassword() {
        val dek = CryptoBox.newDataKey()
        val v = CryptoBox.wrapKey(dek, "x".toCharArray(), fast)
        assertArrayEquals(dek, CryptoBox.unwrapKey(v, "x".toCharArray()))
    }

    @Test
    fun wrongPasswordIsRejected() {
        val v = CryptoBox.wrapKey(CryptoBox.newDataKey(), "geheim".toCharArray(), fast)
        try {
            CryptoBox.unwrapKey(v, "Geheim".toCharArray())
            fail("falsches Passwort akzeptiert")
        } catch (e: CryptoBox.WrongPasswordException) { /* erwartet */ }
    }

    @Test
    fun emptyPasswordIsRejected() {
        try {
            CryptoBox.wrapKey(CryptoBox.newDataKey(), CharArray(0), fast)
            fail("leeres Passwort akzeptiert")
        } catch (e: IllegalArgumentException) { /* erwartet */ }
    }

    @Test
    fun vaultSerializationRoundTripAndPasswordChangeKeepsKey() {
        val dek = CryptoBox.newDataKey()
        val v1 = CryptoBox.Vault.parse(CryptoBox.wrapKey(dek, "alt".toCharArray(), fast).serialize())
        val unwrapped = CryptoBox.unwrapKey(v1, "alt".toCharArray())
        val v2 = CryptoBox.wrapKey(unwrapped, "n".toCharArray(), fast)
        assertNotEquals(CryptoBox.b64(v1.salt), CryptoBox.b64(v2.salt))
        assertArrayEquals(dek, CryptoBox.unwrapKey(v2, "n".toCharArray()))
        try {
            CryptoBox.unwrapKey(v2, "alt".toCharArray())
            fail("altes Passwort nach Wechsel akzeptiert")
        } catch (e: CryptoBox.WrongPasswordException) { /* erwartet */ }
    }

    @Test
    fun vaultDoesNotContainKeyInPlaintext() {
        val dek = CryptoBox.newDataKey()
        val text = CryptoBox.wrapKey(dek, "pw".toCharArray(), fast).serialize()
        assertFalse(text.contains(CryptoBox.b64(dek)))
        assertTrue(text.contains("kdf=PBKDF2WithHmacSHA256"))
    }

    @Test
    fun dataRoundTripAndTamperDetection() {
        val dek = CryptoBox.newDataKey()
        val plain = "{\"name\":\"Müller, Jürgen\"}".toByteArray(Charsets.UTF_8)
        val blob = CryptoBox.encryptData(dek, plain)
        assertArrayEquals(plain, CryptoBox.decryptData(dek, blob))
        assertFalse(String(blob, Charsets.ISO_8859_1).contains("Jürgen"))
        val bad = blob.copyOf()
        bad[bad.size - 1] = (bad[bad.size - 1].toInt() xor 1).toByte()
        try {
            CryptoBox.decryptData(dek, bad)
            fail("Manipulation nicht erkannt")
        } catch (e: CryptoBox.FormatException) { /* erwartet */ }
    }

    @Test
    fun backupRoundTripWithFreshRandomValues() {
        val plain = "{\"format\":\"sitzplan-claude-daten\",\"dataVersion\":8}".toByteArray(Charsets.UTF_8)
        val a = CryptoBox.encryptBackup(plain, "sicherung".toCharArray(), fast)
        val b = CryptoBox.encryptBackup(plain, "sicherung".toCharArray(), fast)
        assertFalse(a.contentEquals(b))
        assertTrue(String(a, Charsets.UTF_8).startsWith(CryptoBox.BACKUP_MAGIC + "\ncryptoFormat=1\n"))
        assertArrayEquals(plain, CryptoBox.decryptBackup(a, "sicherung".toCharArray()))
    }

    @Test
    fun backupNeedsEightCharacters() {
        try {
            CryptoBox.encryptBackup(ByteArray(1), "1234567".toCharArray(), fast)
            fail("zu kurzes Sicherungspasswort akzeptiert")
        } catch (e: IllegalArgumentException) { /* erwartet */ }
        CryptoBox.encryptBackup(ByteArray(1), "12345678".toCharArray(), fast)
    }

    @Test
    fun backupWrongPasswordAndHeaderTampering() {
        val file = CryptoBox.encryptBackup("x".toByteArray(), "sicherung".toCharArray(), fast)
        try {
            CryptoBox.decryptBackup(file, "falsch123".toCharArray())
            fail("falsches Passwort akzeptiert")
        } catch (e: CryptoBox.WrongPasswordException) { /* erwartet */ }
        // Kopf ist als AAD geschützt: eine geänderte Kopfzeile darf nicht durchgehen
        val tampered = String(file, Charsets.UTF_8).replace("kdf=PBKDF2WithHmacSHA256\n", "kdf=PBKDF2WithHmacSHA256\nx=1\n").toByteArray()
        try {
            CryptoBox.decryptBackup(tampered, "sicherung".toCharArray())
            fail("veränderter Kopf akzeptiert")
        } catch (e: CryptoBox.WrongPasswordException) { /* erwartet */ }
    }

    @Test
    fun foreignFilesAndNewerFormatsAreRejectedBeforePassword() {
        try {
            CryptoBox.checkBackupHeader("Nachname;Vorname\n".toByteArray())
            fail("CSV als Sicherung akzeptiert")
        } catch (e: CryptoBox.FormatException) { /* erwartet */ }
        val newer = String(CryptoBox.encryptBackup("x".toByteArray(), "sicherung".toCharArray(), fast), Charsets.UTF_8)
            .replace("cryptoFormat=1", "cryptoFormat=2").toByteArray()
        try {
            CryptoBox.checkBackupHeader(newer)
            fail("neueres Format akzeptiert")
        } catch (e: CryptoBox.FormatException) {
            assertTrue(e.message!!.contains("neueren"))
        }
    }

    @Test
    fun vaultStoreWritesAtomicallyAndWipes() {
        val dir: File = Files.createTempDirectory("sp-test").toFile()
        try {
            val st = VaultStore(dir)
            assertFalse(st.isSetUp())
            val dek = CryptoBox.newDataKey()
            st.writeVault(CryptoBox.wrapKey(dek, "a".toCharArray(), fast))
            assertTrue(st.isSetUp())
            st.writeData(dek, "{\"a\":1}")
            st.writeData(dek, "{\"a\":2}")
            assertEquals("{\"a\":2}", st.readData(CryptoBox.unwrapKey(st.readVault(), "a".toCharArray())))
            assertFalse(File(dir, "vault/data.bin.tmp").exists())
            st.wipe()
            assertFalse(st.isSetUp())
            assertEquals(null, st.readData(dek))
        } finally {
            dir.deleteRecursively()
        }
    }

    @Test
    fun defaultIterationsTiming() {
        // Nur zur Orientierung (Entwicklungsrechner); die Messung auf dem Tablet zeigt die App unter „Einstellungen → Info“.
        val t0 = System.nanoTime()
        CryptoBox.deriveKey("pw".toCharArray(), ByteArray(16), CryptoBox.DEFAULT_ITERATIONS)
        val ms = (System.nanoTime() - t0) / 1_000_000
        println("PBKDF2 ${CryptoBox.DEFAULT_ITERATIONS} Iterationen auf der JVM: $ms ms")
        assertTrue(ms < 30_000)
    }
}
