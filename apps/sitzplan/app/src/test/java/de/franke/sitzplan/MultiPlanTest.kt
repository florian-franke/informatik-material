package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class MultiPlanTest {
    private fun course(): Course = Course(name = "7a", start = "2026-08-01", end = "2027-07-31").apply {
        students.add(Student(first = "Anna", last = "Müller", nickname = "Anni")); seats.add(Seat(studentId = students.single().id)); ensureLesson("2026-11-27")
    }
    @Test fun switchingPlansSeparatesGeometryModeAndViewport() {
        val c = course(); val first = c.currentSeatPlan().id; val originalSeat = c.seats.single().id
        val second = c.addSeatPlan("Computerraum"); c.setDualSeatMode(true); c.gridColumns = 20; c.zoom = 2f; c.panX = 40f; c.seats.add(Seat(x = 3, studentId = c.students.single().id))
        c.selectSeatPlan(first); assertEquals(originalSeat, c.seats.single().id); assertEquals(0, c.seats.single().x); assertEquals(12, c.gridColumns); assertFalse(c.dualSeats); assertEquals(1f, c.zoom)
        c.selectSeatPlan(second.id); assertEquals(20, c.gridColumns); assertTrue(c.dualSeats); assertEquals(2f, c.zoom); assertEquals(40f, c.panX); assertEquals(1, c.students.size)
    }
    @Test fun observationsFromDifferentPlansFormOneRoundAndOneGrade() {
        val c = course(); val id = c.students.single().id; val lesson = c.lessons.single().id; val first = c.currentSeatPlan().id
        c.addNote(id, lesson, "+"); c.addSeatPlan("Raum B", first); c.addNote(id, lesson, "o"); val grade = c.addGrade(id, lesson, 2)
        c.selectSeatPlan(first); assertEquals(1, c.studentRounds(id).size); assertEquals(2, c.roundNotes(c.rounds.single().id).size); assertEquals(grade.id, c.studentGrades(id).single().id); assertEquals(1, c.students.size)
    }
    @Test fun copyingCreatesIndependentSeatsButSharesStudentReferences() {
        val c = course(); val first = c.currentSeatPlan(); val clone = c.addSeatPlan("Kopie", first.id)
        assertNotEquals(first.id, clone.id); assertNotEquals(first.seats.single().id, clone.seats.single().id); assertEquals(first.seats.single().studentId, clone.seats.single().studentId)
        c.moveSeat(clone.seats.single().id, 4, 2); assertEquals(0, first.seats.single().x); assertEquals(4, clone.seats.single().x); Codec.validate(AppState(courses = mutableListOf(c)))
    }
    @Test fun deletingPlanKeepsSharedNotesAndCannotDeleteLastPlan() {
        val c = course(); val first = c.currentSeatPlan().id; val id = c.students.single().id; repeat(2) { c.addNote(id, c.lessons.single().id, "+") }; val g = c.addGrade(id, c.lessons.single().id, 1)
        val second = c.addSeatPlan("Zweiter Raum", first); c.removeSeatPlan(second.id); assertEquals(first, c.currentSeatPlan().id); assertEquals(2, c.notes.size); assertEquals(g.id, c.grades.single().id)
        assertThrows(IllegalArgumentException::class.java) { c.removeSeatPlan(first) }; assertEquals(1, c.seatPlans.size)
    }
    @Test fun validationChecksInactivePlansAndAllowsSameCoordinatesAndStudentAcrossPlans() {
        val c = course(); val first = c.currentSeatPlan().id; val second = c.addSeatPlan("Raum B", first); c.selectSeatPlan(first); val state = AppState(courses = mutableListOf(c)); Codec.validate(state)
        second.seats.add(Seat(x = 1, studentId = c.students.single().id)); assertThrows(IllegalArgumentException::class.java) { Codec.validate(state) }
        second.dualSeats = true; Codec.validate(state); second.seats.last().studentId = "unbekannt"; assertThrows(IllegalArgumentException::class.java) { Codec.validate(state) }
    }
    @Test fun schemaThreeMigrationPreservesComputerRoomGeometryAndAllAssessmentFlags() {
        val c = course(); val id = c.students.single().id; c.setDualSeatMode(true); c.seats.add(Seat(x = 3, y = 2, studentId = id)); c.zoom = 1.7f; c.panY = 32f
        repeat(2) { c.addNote(id, c.lessons.single().id, "o") }; val g = c.addGrade(id, c.lessons.single().id, 3); g.toggleCommunicated(); g.transferredVersion = g.version
        val beforeSeats = c.seats.map { it.id }; val old = legacyStateJson(AppState(courses = mutableListOf(c)), 3)
        val restored = Codec.decode(old.toString()); val r = restored.courses.single(); assertEquals(8, restored.schema); assertEquals(1, r.seatPlans.size); assertEquals("Sitzplan 1", r.currentSeatPlan().name); assertTrue(r.dualSeats); assertEquals(beforeSeats, r.seats.map { it.id }); assertEquals(1.7f, r.zoom); assertEquals(32f, r.panY); assertEquals(g.id, r.grades.single().id); assertTrue(r.grades.single().transferred()); assertTrue(r.grades.single().communicated())
    }
    @Test fun archivingClearsStudentSeatsInEveryPlanAndKeepsGrades() {
        val c = course(); val id = c.students.single().id; val first = c.currentSeatPlan().id; repeat(2) { c.addNote(id, c.lessons.single().id, "+") }; c.addGrade(id, c.lessons.single().id, 1); c.addSeatPlan("Raum B", first)
        c.setStudentArchived(id, true); assertTrue(c.seatPlans.all { it.seats.all { s -> s.studentId == null } }); assertEquals(1, c.grades.size); Codec.validate(AppState(courses = mutableListOf(c)))
    }
    @Test fun namesAndActiveSelectionRemainValidAfterRoundTrip() {
        val c = course(); val first = c.currentSeatPlan().id; val second = c.addSeatPlan("Raum B"); c.renameSeatPlan(second.id, "Labor"); assertThrows(IllegalArgumentException::class.java) { c.addSeatPlan("labor") }; assertThrows(IllegalArgumentException::class.java) { c.renameSeatPlan(first, " ") }
        val r = Codec.copy(AppState(courses = mutableListOf(c))).courses.single(); assertEquals(second.id, r.currentSeatPlan().id); assertEquals("Labor", r.currentSeatPlan().name); assertEquals(2, r.seatPlans.size); assertThrows(IllegalArgumentException::class.java) { r.selectSeatPlan("unbekannt") }
    }
}
