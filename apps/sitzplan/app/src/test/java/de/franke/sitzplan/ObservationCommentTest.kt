package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class ObservationCommentTest {
    private fun state(): AppState {
        val c = Course(name = "7a", start = "2026-08-01", end = "2027-07-31"); c.students.add(Student(first = "Anna", last = "Müller")); c.seats.add(Seat(studentId = c.students.single().id)); c.ensureLesson("2026-11-27")
        return AppState(courses = mutableListOf(c), activeCourseId = c.id)
    }
    @Test fun eachSymbolCanHaveItsOwnMultilineCommentOnSameDate() {
        val s = state(); val c = s.courses.single(); val student = c.students.single().id; val date = c.lessons.single().id
        listOf("+", "o", "−").forEachIndexed { index, symbol -> c.addNote(student, date, symbol, "  Ansatz $index\nNächster Schritt  ") }
        assertEquals(listOf("Ansatz 0\nNächster Schritt", "Ansatz 1\nNächster Schritt", "Ansatz 2\nNächster Schritt"), c.roundNotes(c.openRound(student)!!.id).map { it.comment })
        assertEquals(3, c.notes.size); assertEquals(1, c.rounds.size); assertEquals(1, c.lessons.size); Codec.validate(s)
    }
    @Test fun editingAndRemovingCommentAfterLowGradePreservesAssessmentAndBothFlags() {
        val s = state(); val c = s.courses.single(); val student = c.students.single().id; val date = c.lessons.single().id
        val note = c.addNote(student, date, "−"); c.addNote(student, date, "−"); val grade = c.addGrade(student, date, 5)
        grade.toggleCommunicated(); grade.transferredVersion = grade.version; grade.transferredAt = now(); val beforeGrade = Codec.gson.toJson(grade)
        val before = listOf(note.id, note.roundId, note.lessonId, note.symbol, note.sequence.toString(), note.createdAt.toString())
        c.setNoteComment(note.id, "Grundbegriffe fehlen. Gemeinsam wiederholen.")
        assertEquals(beforeGrade, Codec.gson.toJson(grade)); assertTrue(grade.communicated()); assertTrue(grade.transferred()); assertNull(c.openRound(student)); assertFalse(c.rounds.single().review)
        assertEquals(before, listOf(note.id, note.roundId, note.lessonId, note.symbol, note.sequence.toString(), note.createdAt.toString()))
        c.setNoteComment(note.id, " "); assertEquals("", note.comment); assertEquals(2, c.notes.size); assertEquals(1, c.grades.size)
    }
    @Test fun commentsDoNotCountAsObservationsOrChangeSuggestion() {
        val c = state().courses.single(); val student = c.students.single().id; val date = c.lessons.single().id
        val note = c.addNote(student, date, "+", "− − − sind nur Text"); assertThrows(IllegalArgumentException::class.java) { c.addGrade(student, date, 1) }
        repeat(2) { c.addNote(student, date, "+") }; assertEquals(listOf(1), suggestion(c, student, Settings()))
        c.setNoteComment(note.id, "anderer Hinweis"); assertEquals(listOf(1), suggestion(c, student, Settings())); assertEquals(3, c.notes.size)
    }
    @Test fun commentLengthIsValidatedBeforeAddingAnythingAndInImportedState() {
        val s = state(); val c = s.courses.single(); val student = c.students.single().id; val date = c.lessons.single().id
        assertThrows(IllegalArgumentException::class.java) { c.addNote(student, date, "−", "x".repeat(2001)) }; assertTrue(c.notes.isEmpty()); assertTrue(c.rounds.isEmpty())
        val note = c.addNote(student, date, "−", "x".repeat(2000)); assertThrows(IllegalArgumentException::class.java) { c.setNoteComment(note.id, "x".repeat(2001)) }; assertEquals(2000, note.comment.length)
        note.comment += "x"; assertThrows(IllegalArgumentException::class.java) { Codec.validate(s) }
    }
    @Test fun oldSchemaFiveGetsEmptyCommentsWithoutLosingRoomsPlansOrGradeFlags() {
        val s = state(); val c = s.courses.single(); val student = c.students.single().id; val date = c.lessons.single().id
        repeat(2) { c.addNote(student, date, "−") }; val grade = c.addGrade(student, date, 5); grade.toggleCommunicated(); grade.transferredVersion = grade.version
        val room = s.saveRoomTemplate(c.id, "R101"); val plan = s.createPlanFromRoom(c.id, room.id, "Raum A"); val old = Codec.gson.toJsonTree(s).asJsonObject
        old.addProperty("schema", 5); old.getAsJsonArray("courses")[0].asJsonObject.getAsJsonArray("notes").forEach { it.asJsonObject.remove("comment") }
        val restored = Codec.decode(old.toString()); val migrated = restored.courses.single()
        assertEquals(8, restored.schema); assertTrue(migrated.notes.all { it.comment == "" }); assertEquals(c.notes.map { it.id }, migrated.notes.map { it.id }); assertEquals(plan.id, migrated.currentSeatPlan().id); assertEquals(room.id, restored.roomTemplates.single().id); assertTrue(migrated.grades.single().communicated()); assertTrue(migrated.grades.single().transferred())
    }
}
