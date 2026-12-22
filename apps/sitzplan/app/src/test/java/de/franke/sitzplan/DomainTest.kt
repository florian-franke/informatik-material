package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test
import java.time.LocalDate

class DomainTest {
    private fun course(): Course = Course(name = "7a", start = "2026-08-01", end = "2027-07-31").apply { students.add(Student(first = "Anna", last = "Müller")); ensureLesson("2026-09-07"); ensureLesson("2026-09-10") }
    private fun fail(action: () -> Unit) { try { action(); fail("Exception expected") } catch (_: IllegalArgumentException) {} catch (_: IllegalStateException) {} }
    @Test fun allTwentySevenSymbolOrdersUseTheConfiguredCountRules() {
        val settings = Settings()
        for (a in listOf("+", "o", "−")) for (b in listOf("+", "o", "−")) for (d in listOf("+", "o", "−")) {
            val c = course(); val st = c.students.first().id
            listOf(a, b, d).forEach { c.addNote(st, c.lessons.first().id, it) }
            val symbols = listOf(a, b, d); val key = listOf("+", "o", "−").joinToString("") { s -> symbols.count { it == s }.toString() }
            assertEquals(key, defaultRules()[key], suggestion(c, st, settings))
        }
    }
    @Test fun latestThreeReplaceEarlierNotesAndLessThanThreeHasNoSuggestion() {
        val c = course(); val st = c.students.first().id; val lesson = c.lessons.first().id
        repeat(2) { c.addNote(st, lesson, "+") }; assertTrue(suggestion(c, st, Settings()).isEmpty())
        c.addNote(st, lesson, "+"); assertEquals(listOf(1), suggestion(c, st, Settings()))
        c.addNote(st, lesson, "−"); assertTrue(suggestion(c, st, Settings()).isEmpty()); assertEquals(4, c.notes.size)
    }
    @Test fun negativeOutsideWindowDoesNotInfluenceSuggestion() {
        val c = course(); val st = c.students.first().id
        listOf("−", "+", "o", "o").forEach { c.addNote(st, c.lessons.first().id, it) }
        assertEquals(listOf(2), suggestion(c, st, Settings()))
    }
    @Test fun historicalInsertionIsSortedByLessonDateInsteadOfCaptureTime() {
        val c = course(); val st = c.students.first().id
        repeat(3) { c.addNote(st, c.lessons.last().id, "+") }
        c.addNote(st, c.lessons.first().id, "−")
        assertEquals(listOf("−", "+", "+", "+"), c.roundNotes(c.openRound(st)!!.id).map { it.symbol })
        assertEquals(listOf(1), suggestion(c, st, Settings()))
    }
    @Test fun gradingRequiresTwoObservationsAndNewRoundKeepsExistingGradeCount() {
        val c = course(); val st = c.students.first().id; val lesson = c.lessons.first().id
        c.addNote(st, lesson, "+"); fail { c.addGrade(st, lesson, 2) }
        c.addNote(st, lesson, "o"); c.addGrade(st, lesson, 2); assertNull(c.openRound(st))
        fail { c.addNote(st, lesson, "+") }
        c.startRound(st); assertEquals(1, c.studentGrades(st).size); assertEquals(0, c.roundNotes(c.openRound(st)!!.id).size)
        repeat(2) { c.addNote(st, lesson, "o") }; c.addGrade(st, lesson, 3)
        c.startRound(st); assertEquals(2, c.studentGrades(st).size)
    }
    @Test fun roundPersistsAcrossDatesAndGradeHasItsOwnDate() {
        val c = course(); val st = c.students.first().id
        val first = c.addNote(st, c.lessons.first().id, "+"); val second = c.addNote(st, c.lessons.last().id, "o")
        assertEquals(first.roundId, second.roundId)
        val grade = c.addGrade(st, c.lessons.last().id, 2)
        assertEquals(c.lessons.last().id, grade.lessonId); assertEquals(c.lessons.first().id, first.lessonId)
    }
    @Test fun cannotStartTwoOpenRounds() { val c = course(); val st = c.students.first().id; c.startRound(st); fail { c.startRound(st) } }
    @Test fun changingGradeInvalidatesItsTransferredVersion() {
        val c = course(); val st = c.students.first().id; repeat(2) { c.addNote(st, c.lessons.first().id, "+") }
        val grade = c.addGrade(st, c.lessons.first().id, 2); grade.transferredVersion = grade.version; grade.transferredAt = now()
        assertTrue(grade.transferred()); c.editGrade(grade.id, 3); assertFalse(grade.transferred()); assertEquals(2, grade.version)
    }
    @Test fun changingObservationDoesNotRecomputeCompletedGrade() {
        val c = course(); val st = c.students.first().id; repeat(3) { c.addNote(st, c.lessons.first().id, "+") }
        val grade = c.addGrade(st, c.lessons.first().id, 1); c.editNote(c.notes.first().id, "−")
        assertEquals(1, grade.value); assertTrue(c.rounds.first().review)
    }
    @Test fun undoGradeCannotCreateMultipleOpenRoundsWithObservations() {
        val c = course(); val st = c.students.first().id; repeat(2) { c.addNote(st, c.lessons.first().id, "+") }; val g = c.addGrade(st, c.lessons.first().id, 1)
        c.startRound(st); c.addNote(st, c.lessons.first().id, "o"); fail { c.deleteGrade(g.id) }; assertEquals(1, c.grades.size)
    }
    @Test fun emptyNextRoundCanBeRemovedWhenGradeIsReopened() {
        val c = course(); val st = c.students.first().id; repeat(2) { c.addNote(st, c.lessons.first().id, "+") }; val g = c.addGrade(st, c.lessons.first().id, 1)
        c.startRound(st); c.deleteGrade(g.id); assertEquals(1, c.rounds.size); assertEquals(2, c.roundNotes(c.openRound(st)!!.id).size)
    }
    @Test fun changingTimetableKeepsPastAndPopulatedFutureLessons() {
        val c = course(); c.lessons.clear(); c.schedules.add(Schedule(from = c.start, until = c.end, days = mutableListOf(1, 4)))
        c.generatedDates(c.start, c.end, listOf(1, 4)).forEach { c.ensureLesson(it, false) }
        val past = c.lessons.filter { it.date < "2026-11-27" }.map { it.id }.toSet(); val future = c.lessons.first { it.date > "2026-11-27" }
        c.addNote(c.students.first().id, future.id, "+"); c.changeSchedule(listOf(2), "2026-11-27")
        assertTrue(c.lessons.map { it.id }.containsAll(past)); assertTrue(c.lessons.any { it.id == future.id }); assertEquals(1, c.notes.size)
        assertTrue(c.lessons.any { it.date > "2026-11-27" && LocalDate.parse(it.date).dayOfWeek.value == 2 })
    }
    @Test fun correctionMergesDatesPreservingNotesGradesAndTransfer() {
        val c = course(); val st = c.students.first().id; c.addNote(st, c.lessons.first().id, "+"); c.addNote(st, c.lessons.last().id, "o")
        val g = c.addGrade(st, c.lessons.last().id, 2); g.transferredVersion = g.version; g.transferredAt = now()
        val firstId = c.lessons.first().id; val secondId = c.lessons.last().id
        c.correctDates(mapOf(firstId to "2026-09-08", secondId to "2026-09-08"), listOf(2))
        assertEquals(2, c.notes.size); assertEquals(1, c.notes.map { it.lessonId }.distinct().size); assertEquals(c.notes.first().lessonId, g.lessonId); assertTrue(g.transferred())
    }
    @Test fun fallbackNeverSelectsFutureDate() {
        val c = course(); assertNull(c.targetDate(LocalDate.parse("2026-09-01"))); assertEquals("2026-09-07", c.targetDate(LocalDate.parse("2026-09-09"))); assertEquals("2026-09-10", c.targetDate(LocalDate.parse("2026-09-10")))
    }
    @Test fun singleDateCorrectionDoesNotRecreateOriginalColumn() {
        val c = course(); val id = c.lessons.first().id
        c.remapDates(mapOf(id to "2026-09-08"))
        assertEquals(2, c.lessons.size); assertEquals("2026-09-08", c.lesson(id).date); assertFalse(c.lessons.any { it.date == "2026-09-07" })
    }
    @Test fun swappingSeatsDoesNotDuplicateStudents() {
        val c = course(); val second = Student(full = "Ben Beispiel"); c.students.add(second)
        c.seats.add(Seat(studentId = c.students.first().id)); c.seats.add(Seat(x = 1, studentId = second.id))
        val original = c.seats.first().studentId; c.assignSeat(c.seats.first().id, second.id)
        assertEquals(second.id, c.seats.first().studentId); assertEquals(original, c.seats.last().studentId)
        c.moveSeat(c.seats.first().id, 1, 0); assertEquals(0, c.seats.last().x)
    }
    @Test fun stateRoundTripKeepsIdentityAndUnicodeAndRejectsInvalidReferences() {
        val c = course(); val s = AppState(activeCourseId = c.id, courses = mutableListOf(c)); c.addNote(c.students.first().id, c.lessons.first().id, "o")
        val roundtrip = Codec.decode(Codec.encode(s)); assertEquals(c.students.first().id, roundtrip.courses.first().students.first().id); assertEquals("Anna Müller", roundtrip.courses.first().students.first().name())
        c.notes.first().lessonId = "missing"; fail { Codec.validate(s) }
    }
    @Test fun customRulesAndCodesChangeSuggestionsWithoutChangingStoredGrade() {
        val c = course(); val st = c.students.first().id; listOf("+", "+", "−").forEach { c.addNote(st, c.lessons.first().id, it) }
        val settings = Settings(); assertTrue(suggestion(c, st, settings).isEmpty()); settings.rules["201"] = mutableListOf(3, 4)
        assertEquals(listOf(3, 4), suggestion(c, st, settings)); settings.suggestions = false; assertTrue(suggestion(c, st, settings).isEmpty())
    }
    @Test fun csvHandlesBomQuotedDelimiterEscapedQuoteAndMultilineCells() {
        val result = Csv.parse("\uFEFFNachname;Vorname\r\n\"Müller;Meier\";\"Anna\"\r\n\"Beispiel\"\"name\";\"Ben\nB.\"\r\n")
        assertEquals(listOf("Nachname", "Vorname"), result.headers); assertEquals("Müller;Meier", result.rows[0][0]); assertEquals("Beispiel\"name", result.rows[1][0]); assertEquals("Ben\nB.", result.rows[1][1])
    }
    @Test fun csvDetectsCommaAndRejectsUnclosedQuotation() { assertEquals(listOf("Müller", "Anna"), Csv.parse("Nachname,Vorname\nMüller,Anna").rows.first()); fail { Csv.parse("Name\n\"Anna") } }
    @Test fun communicationStatusIsPerGradeAndIndependentOfSystemTransfer() {
        val c = course(); val id = c.students.first().id; val lesson = c.lessons.first().id
        repeat(2) { c.addNote(id, lesson, "+") }; val first = c.addGrade(id, lesson, 1); first.toggleCommunicated()
        c.startRound(id); repeat(2) { c.addNote(id, lesson, "o") }; val second = c.addGrade(id, lesson, 3); second.transferredVersion = second.version
        assertTrue(first.communicated()); assertFalse(first.transferred()); assertFalse(second.communicated()); assertTrue(second.transferred())
        first.toggleCommunicated(); assertFalse(first.communicated()); assertNull(first.communicatedAt); assertTrue(second.transferred())
    }
    @Test fun gradeCorrectionRequiresCommunicationAndTransferAgain() {
        val c = course(); val id = c.students.first().id; val lesson = c.lessons.first().id
        repeat(2) { c.addNote(id, lesson, "+") }; val grade = c.addGrade(id, lesson, 2); grade.toggleCommunicated(); grade.transferredVersion = grade.version
        c.editGrade(grade.id, 3); assertFalse(grade.communicated()); assertFalse(grade.transferred())
        grade.toggleCommunicated(); assertTrue(grade.communicated()); assertFalse(grade.transferred())
    }
    @Test fun dateCorrectionAndObservationCorrectionPreserveCommunicatedGradeValue() {
        val c = course(); val id = c.students.first().id; val lesson = c.lessons.first().id
        repeat(2) { c.addNote(id, lesson, "+") }; val grade = c.addGrade(id, lesson, 2); grade.toggleCommunicated(); val timestamp = grade.communicatedAt
        c.remapDates(mapOf(lesson to "2026-09-08")); c.editNote(c.notes.first().id, "o")
        assertTrue(grade.communicated()); assertEquals(timestamp, grade.communicatedAt); assertEquals(2, grade.value)
    }
}
