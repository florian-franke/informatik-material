package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class DirectGradeDateTest {
    private fun course(): Course = Course(name = "7a", start = "2026-08-01", end = "2027-07-31").apply { students.add(Student(first = "Anna", last = "Beispiel")); ensureLesson("2026-11-27") }
    @Test fun directGradesNeedNoSymbolsAndCreateSeparateClosedRounds() {
        val c = course(); val id = c.students.single().id; val lesson = c.lessons.single().id
        val first = c.addDirectGrade(id, lesson, 2); val second = c.addDirectGrade(id, lesson, 3)
        assertTrue(c.notes.isEmpty()); assertEquals(2, c.rounds.size); assertNotEquals(first.roundId, second.roundId); assertNull(c.openRound(id)); assertEquals(2, c.studentGrades(id).size)
        Codec.validate(AppState(courses = mutableListOf(c)))
    }
    @Test fun directGradeUsesExistingOpenRoundAndLeavesItsNotes() {
        val c = course(); val id = c.students.single().id; val lesson = c.lessons.single().id; val note = c.addNote(id, lesson, "o", "Ansatz")
        val grade = c.addDirectGrade(id, lesson, 4); assertEquals(note.roundId, grade.roundId); assertEquals(1, c.rounds.size); assertEquals("Ansatz", c.notes.single().comment); assertNull(c.openRound(id))
    }
    @Test fun invalidDirectGradeDoesNotCreateRoundAndUsualObservationGradeStillChecksMinimum() {
        val c = course(); val id = c.students.single().id; val lesson = c.lessons.single().id
        assertThrows(IllegalArgumentException::class.java) { c.addDirectGrade(id, lesson, 7) }; assertTrue(c.rounds.isEmpty())
        c.students.single().archived = true; assertThrows(IllegalArgumentException::class.java) { c.addDirectGrade(id, lesson, 2) }; assertTrue(c.rounds.isEmpty())
        c.students.single().archived = false; c.addNote(id, lesson, "+"); assertThrows(IllegalArgumentException::class.java) { c.addGrade(id, lesson, 2) }
    }
    @Test fun individualDateCorrectionsPreserveOtherEntriesCommentsAndGradeFlags() {
        val c = course(); val id = c.students.single().id; val lesson = c.lessons.single().id; val note = c.addNote(id, lesson, "−", "Hinweis"); val other = c.addNote(id, lesson, "o")
        val grade = c.addGrade(id, lesson, 5); grade.toggleCommunicated(); grade.transferredVersion = grade.version; val created = note.createdAt; val sequence = note.sequence
        c.moveNoteDate(note.id, "2026-11-26"); assertEquals(lesson, other.lessonId); assertEquals(lesson, grade.lessonId); assertEquals("Hinweis", note.comment); assertEquals(created, note.createdAt); assertEquals(sequence, note.sequence)
        c.moveGradeDate(grade.id, "2026-11-26"); assertEquals(note.lessonId, grade.lessonId); assertEquals(1, grade.version); assertTrue(grade.communicated()); assertTrue(grade.transferred()); assertEquals(2, c.lessons.size)
    }
    @Test fun datedDirectGradeRoundTripKeepsNoArtificialObservations() {
        val c = course(); val id = c.students.single().id; val lesson = c.ensureLesson("2026-12-01"); val grade = c.addDirectGrade(id, lesson.id, 1)
        val restored = Codec.copy(AppState(courses = mutableListOf(c))).courses.single()
        assertTrue(restored.notes.isEmpty()); assertEquals(grade.id, restored.grades.single().id); assertEquals("2026-12-01", restored.lesson(restored.grades.single().lessonId).date)
    }
}
