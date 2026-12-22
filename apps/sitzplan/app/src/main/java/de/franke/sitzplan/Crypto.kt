package de.franke.sitzplan

import java.nio.charset.StandardCharsets.UTF_8
import java.security.SecureRandom
import java.util.Base64
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

data class Envelope(var format: Int = 1, var iterations: Int = 600_000, var salt: String = "", var wrapIv: String = "", var wrappedKey: String = "", var dataIv: String = "", var ciphertext: String = "")

class VaultSession internal constructor(internal var envelope: Envelope, internal val key: ByteArray) {
    fun seal(state: AppState): ByteArray {
        Codec.validate(state)
        val iv = Crypto.random(12)
        val plain = Codec.encode(state).toByteArray(UTF_8)
        val ciphertext = try { Crypto.encrypt(key, iv, plain, "sitzplan-data-v1") } finally { plain.fill(0) }
        val next = envelope.copy(dataIv = Crypto.b64(iv), ciphertext = Crypto.b64(ciphertext))
        return Codec.gson.toJson(next).toByteArray(UTF_8).also {
            require(it.size <= 32_000_000) { "Der verschlüsselte Datenbestand überschreitet 32 MB. Die Änderung wurde nicht gespeichert; der bisherige Stand bleibt erhalten." }
        }
    }
    fun changePassword(password: CharArray): Envelope = Crypto.wrap(key, password)
    fun close() { key.fill(0) }
}

object Crypto {
    private val random = SecureRandom()
    fun random(size: Int): ByteArray = ByteArray(size).also { random.nextBytes(it) }
    fun b64(value: ByteArray): String = Base64.getEncoder().encodeToString(value)
    private fun unb64(value: String): ByteArray = Base64.getDecoder().decode(value)
    internal fun encrypt(key: ByteArray, iv: ByteArray, plain: ByteArray, aad: String): ByteArray = Cipher.getInstance("AES/GCM/NoPadding").run {
        init(Cipher.ENCRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, iv)); updateAAD(aad.toByteArray(UTF_8)); doFinal(plain)
    }
    private fun decrypt(key: ByteArray, iv: ByteArray, cipher: ByteArray, aad: String): ByteArray = Cipher.getInstance("AES/GCM/NoPadding").run {
        require(iv.size == 12)
        init(Cipher.DECRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, iv)); updateAAD(aad.toByteArray(UTF_8)); doFinal(cipher)
    }
    private fun derive(password: CharArray, salt: ByteArray, iterations: Int): ByteArray {
        require(salt.size == 32 && iterations in 600_000..2_000_000) { "Nicht unterstützte Verschlüsselungsparameter." }
        val spec = PBEKeySpec(password, salt, iterations, 256)
        return try { SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded } finally { spec.clearPassword() }
    }
    internal fun wrap(key: ByteArray, password: CharArray): Envelope {
        require(password.isNotEmpty()) { "Bitte ein Passwort eingeben." }
        val salt = random(32); val iv = random(12); val envelope = Envelope(salt = b64(salt), wrapIv = b64(iv))
        val derived = derive(password, salt, envelope.iterations)
        try { envelope.wrappedKey = b64(encrypt(derived, iv, key, "sitzplan-key-v1")) } finally { derived.fill(0) }
        return envelope
    }
    fun create(password: CharArray): VaultSession {
        val key = random(32)
        return try { VaultSession(wrap(key, password), key) } catch (e: Exception) { key.fill(0); throw e }
    }
    fun open(bytes: ByteArray, password: CharArray): Pair<VaultSession, AppState> {
        require(bytes.size <= 32_000_000) { "Die Sicherung ist zu groß." }
        var key: ByteArray? = null
        try {
            val e = Codec.gson.fromJson(String(bytes, UTF_8), Envelope::class.java)
            require(e.format == 1) { "Nicht unterstützte Sicherungsversion." }
            val derived = derive(password, unb64(e.salt), e.iterations)
            key = try { decrypt(derived, unb64(e.wrapIv), unb64(e.wrappedKey), "sitzplan-key-v1") } finally { derived.fill(0) }
            require(key.size == 32)
            val plaintext = decrypt(key, unb64(e.dataIv), unb64(e.ciphertext), "sitzplan-data-v1")
            val state = try { Codec.decode(String(plaintext, UTF_8)) } finally { plaintext.fill(0) }
            return VaultSession(e, key) to state
        } catch (e: Exception) { key?.fill(0); throw IllegalArgumentException("Passwort falsch, Datei beschädigt oder Format nicht unterstützt.", e) }
    }
    fun export(state: AppState, password: CharArray): ByteArray {
        require(password.size >= 8) { "Bitte für die Sicherung mindestens acht Zeichen verwenden." }
        val session = create(password)
        return try { session.seal(state) } finally { session.close() }
    }
}
