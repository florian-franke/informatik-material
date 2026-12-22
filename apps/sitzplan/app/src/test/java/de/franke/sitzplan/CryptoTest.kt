package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test
import java.nio.charset.StandardCharsets.UTF_8

class CryptoTest {
    private val password get() = "Test-Passwort-Ä2026".toCharArray()
    private fun data(): AppState { val c = Course(name = "7a", year = "2026/27", start = "2026-08-01", end = "2027-07-31"); c.students.add(Student(full = "Anna Geheimername")); c.ensureLesson("2026-11-27"); c.addNote(c.students.first().id, c.lessons.first().id, "+"); return AppState(courses = mutableListOf(c), activeCourseId = c.id) }
    @Test fun encryptedRoundTripContainsNoPlainNamesAndHasIndependentRandomness() {
        val a = Crypto.export(data(), password); val b = Crypto.export(data(), password)
        assertFalse(String(a, UTF_8).contains("Geheimername")); assertFalse(a.contentEquals(b))
        val (session, restored) = Crypto.open(a, password); try { assertEquals("Anna Geheimername", restored.courses.first().students.first().name()); assertEquals(1, restored.courses.first().notes.size) } finally { session.close() }
    }
    @Test fun wrongPasswordAndTamperedCiphertextAreRejected() {
        val bytes = Crypto.export(data(), password)
        assertThrows(IllegalArgumentException::class.java) { Crypto.open(bytes, "falschesPasswort".toCharArray()) }
        val env = Codec.gson.fromJson(String(bytes, UTF_8), Envelope::class.java); val cipher = java.util.Base64.getDecoder().decode(env.ciphertext); cipher[5] = (cipher[5].toInt() xor 1).toByte(); env.ciphertext = Crypto.b64(cipher)
        assertThrows(IllegalArgumentException::class.java) { Crypto.open(Codec.gson.toJson(env).toByteArray(UTF_8), password) }
    }
    @Test fun rewrappingChangesPasswordAndLeavesOlderBackupUsable() {
        val s = Crypto.create(password); val original = s.seal(data()); val next = "Neues-Passwort-2026".toCharArray()
        try {
            s.envelope = s.changePassword(next); val changed = s.seal(data())
            assertThrows(IllegalArgumentException::class.java) { Crypto.open(changed, password) }
            Crypto.open(changed, next).first.close(); Crypto.open(original, password).first.close()
        } finally { s.close(); assertTrue(s.key.all { it == 0.toByte() }) }
    }
    @Test fun excessiveKdfParametersAreRejectedBeforeExpensiveDerivation() {
        val env = Envelope(iterations = Int.MAX_VALUE, salt = Crypto.b64(ByteArray(32)))
        assertThrows(IllegalArgumentException::class.java) { Crypto.open(Codec.gson.toJson(env).toByteArray(UTF_8), password) }
    }
    @Test fun encryptedVersionOneBackupMigratesWithoutExposingLegacySurname() {
        val old = legacyStateJson(data(), 1)
        old.getAsJsonArray("courses")[0].asJsonObject.getAsJsonArray("students")[0].asJsonObject.remove("nickname")
        val s = Crypto.create(password)
        try {
            val iv = Crypto.random(12); val envelope = s.envelope.copy(dataIv = Crypto.b64(iv), ciphertext = Crypto.b64(Crypto.encrypt(s.key, iv, old.toString().toByteArray(UTF_8), "sitzplan-data-v1")))
            val (opened, migrated) = Crypto.open(Codec.gson.toJson(envelope).toByteArray(UTF_8), password)
            try { assertEquals(8, migrated.schema); assertEquals("Anna Geheimername", migrated.courses.first().students.first().name()); assertEquals("Vorname ergänzen", migrated.courses.first().students.first().seatName()); assertEquals(1, migrated.courses.first().notes.size) } finally { opened.close() }
        } finally { s.close() }
    }
    @Test fun singleCharacterAppPasswordsCreateUnlockAndRewrapExistingData() {
        val s = Crypto.create(charArrayOf('7')); val original = s.seal(data())
        try {
            Crypto.open(original, charArrayOf('7')).let { (opened, restored) -> try { assertEquals("Anna Geheimername", restored.courses.first().students.first().name()) } finally { opened.close() } }
            s.envelope = s.changePassword(charArrayOf('q')); val changed = s.seal(data())
            assertThrows(IllegalArgumentException::class.java) { Crypto.open(changed, charArrayOf('7')) }
            Crypto.open(changed, charArrayOf('q')).let { (opened, restored) -> try { assertEquals(1, restored.courses.first().notes.size) } finally { opened.close() } }
        } finally { s.close() }
    }
    @Test fun emptyAppPasswordsAndShortBackupPasswordsAreStillRejected() {
        assertThrows(IllegalArgumentException::class.java) { Crypto.create(charArrayOf()) }
        val s = Crypto.create(charArrayOf('a'))
        try { assertThrows(IllegalArgumentException::class.java) { s.changePassword(charArrayOf()) } } finally { s.close() }
        assertThrows(IllegalArgumentException::class.java) { Crypto.export(data(), charArrayOf('a')) }
    }
    @Test fun encryptedBackupKeepsAllPlansAndOneSharedClassRecord() {
        val state = data(); val c = state.courses.first(); val id = c.students.first().id; c.seats.add(Seat(studentId = id))
        val first = c.currentSeatPlan().id; val second = c.addSeatPlan("Computerraum", first); c.setDualSeatMode(true); c.seats.add(Seat(x = 1, studentId = id))
        val encoded = Crypto.export(state, password); val (opened, restored) = Crypto.open(encoded, password)
        try { val r = restored.courses.single(); assertEquals(2, r.seatPlans.size); assertEquals(second.id, r.currentSeatPlan().id); assertTrue(r.dualSeats); assertEquals(2, r.assignedSeatCount(id)); r.selectSeatPlan(first); assertFalse(r.dualSeats); assertEquals(1, r.assignedSeatCount(id)); assertEquals(1, r.students.size); assertEquals(1, r.notes.size) } finally { opened.close() }
    }
    @Test fun encryptedBackupKeepsIndividualCommentsWithoutPlaintextExposure() {
        val source = data(); val c = source.courses.single(); c.setNoteComment(c.notes.single().id, "Fachbegriff verwechselt – gemeinsam wiederholen.\nNächster Schritt: Beispiel erklären.")
        val exported = Crypto.export(source, password); assertFalse(String(exported, UTF_8).contains("Fachbegriff"))
        val (opened, restored) = Crypto.open(exported, password)
        try { assertEquals(c.notes.single().comment, restored.courses.single().notes.single().comment); assertEquals(c.notes.single().id, restored.courses.single().notes.single().id) } finally { opened.close() }
    }
    @Test fun sicknessAndItsStableDateSurviveEncryptedBackupWithoutPlaintext() {
        val source = data(); val c = source.courses.single(); c.setSick(c.students.single().id, c.lessons.single().id, true); val bytes = Crypto.export(source, password)
        assertFalse(String(bytes, UTF_8).contains("sickness")); val (opened, restored) = Crypto.open(bytes, password)
        try { val r = restored.courses.single(); assertEquals(c.sickness.single().id, r.sickness.single().id); assertEquals(1, r.sicknessCount(r.students.single().id)); assertEquals(SicknessState.CURRENT, r.sicknessState(r.students.single().id, "2026-11-27")) } finally { opened.close() }
    }
    @Test fun checklistNamesChecksAndNotesSurviveEncryptedBackup() {
        val state = data(); val list = state.copyRosterToChecklist(state.courses.single().id, "Rücklauf Klassenarbeit"); list.setChecked(list.entries.single().id, true); list.setNote(list.entries.single().id, "Unterschrift nachreichen")
        val bytes = Crypto.export(state, password); assertFalse(String(bytes, UTF_8).contains("Unterschrift")); val (opened, restored) = Crypto.open(bytes, password)
        try { val result = restored.currentChecklist()!!; assertEquals(list.id, result.id); assertEquals(list.entries.single().name, result.entries.single().name); assertTrue(result.entries.single().checked); assertEquals("Unterschrift nachreichen", result.entries.single().note); assertEquals(state.courses.single().notes.single().id, restored.courses.single().notes.single().id) } finally { opened.close() }
    }
    @Test fun encryptedBackupRestoresEmptyRoomTemplatesAndIndependentClassPlans() {
        val state = data(); val source = state.courses.single(); source.seats.add(Seat(studentId = source.students.single().id)); val room = state.saveRoomTemplate(source.id, "Raum 101")
        val target = Course(name = "8b", start = "2026-08-01", end = "2027-07-31"); target.students.add(Student(first = "Ben", last = "Beispiel")); state.courses.add(target); state.createPlanFromRoom(target.id, room.id, "Raum 101")
        val (opened, restored) = Crypto.open(Crypto.export(state, password), password)
        try { assertEquals(1, restored.roomTemplates.size); assertTrue(restored.roomTemplates.single().seats.all { it.studentId == null }); assertEquals(1, restored.course(source.id).notes.size); assertTrue(restored.course(target.id).seats.all { it.studentId == null }); assertEquals(1, restored.course(target.id).students.size) } finally { opened.close() }
    }
}
