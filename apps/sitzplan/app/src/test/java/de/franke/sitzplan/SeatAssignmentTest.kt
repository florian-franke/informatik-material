package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class SeatAssignmentTest {
    private fun course(): Course = Course(name = "7a", start = "2026-08-01", end = "2027-07-31").apply {
        students.add(Student(first = "Anna", last = "Müller")); students.add(Student(first = "Ben", last = "Beispiel"))
        seats.add(Seat(studentId = students[0].id)); seats.add(Seat(x = 1, studentId = students[1].id)); seats.add(Seat(x = 2)); seats.add(Seat(x = 3)); ensureLesson("2026-11-27")
    }
    @Test fun normalModeRetainsOneSeatAndExistingSwapBehaviour() {
        val c = course(); val anna = c.students[0].id; val ben = c.students[1].id
        assertFalse(c.dualSeats); assertEquals(1, c.seatLimit()); c.assignSeat(c.seats[1].id, anna)
        assertEquals(ben, c.seats[0].studentId); assertEquals(anna, c.seats[1].studentId); assertEquals(1, c.assignedSeatCount(anna)); assertEquals(2, c.selectableStudents(c.seats[2].id).size)
    }
    @Test fun secondSeatPreservesFirstAndThirdIsRejectedBeforeAnyReplacement() {
        val c = course(); val anna = c.students[0].id; val ben = c.students[1].id; c.setDualSeatMode(true)
        c.assignSeat(c.seats[2].id, anna); assertEquals(anna, c.seats[0].studentId); assertEquals(2, c.assignedSeatCount(anna))
        assertThrows(IllegalArgumentException::class.java) { c.assignSeat(c.seats[1].id, anna) }
        assertEquals(ben, c.seats[1].studentId); assertEquals(2, c.assignedSeatCount(anna)); assertFalse(c.selectableStudents(c.seats[3].id).any { it.id == anna })
        assertTrue(c.selectableStudents(c.seats[0].id).any { it.id == anna }); c.assignSeat(c.seats[0].id, anna); assertEquals(2, c.assignedSeatCount(anna))
    }
    @Test fun freeingASeatMakesTheSameStudentSelectableAgain() {
        val c = course(); val id = c.students[0].id; c.setDualSeatMode(true); c.assignSeat(c.seats[2].id, id); c.assignSeat(c.seats[0].id, null)
        assertEquals(1, c.assignedSeatCount(id)); assertTrue(c.selectableStudents(c.seats[3].id).any { it.id == id }); c.assignSeat(c.seats[3].id, id); assertEquals(2, c.assignedSeatCount(id))
    }
    @Test fun disablingRequiresExplicitlyFreeingDuplicateAssignmentsWithoutChangingGrades() {
        val c = course(); val id = c.students[0].id; c.setDualSeatMode(true); c.assignSeat(c.seats[2].id, id)
        repeat(2) { c.addNote(id, c.lessons[0].id, "+") }; val grade = c.addGrade(id, c.lessons[0].id, 1); grade.toggleCommunicated(); grade.transferredVersion = grade.version
        val before = Codec.encode(AppState(courses = mutableListOf(c)))
        assertThrows(IllegalArgumentException::class.java) { c.setDualSeatMode(false) }; assertTrue(c.dualSeats); assertEquals(before, Codec.encode(AppState(courses = mutableListOf(c))))
        c.assignSeat(c.seats[2].id, null); c.setDualSeatMode(false); assertFalse(c.dualSeats); assertTrue(grade.communicated()); assertTrue(grade.transferred()); assertEquals(2, c.notes.size)
    }
    @Test fun validatorEnforcesTheConfiguredLimitEvenForDirectlyModifiedData() {
        val c = course(); val id = c.students[0].id; c.seats[2].studentId = id
        assertThrows(IllegalArgumentException::class.java) { Codec.validate(AppState(courses = mutableListOf(c))) }
        c.dualSeats = true; Codec.validate(AppState(courses = mutableListOf(c)))
        c.seats[3].studentId = id; assertThrows(IllegalArgumentException::class.java) { Codec.validate(AppState(courses = mutableListOf(c))) }
    }
    @Test fun automaticDistributionCreatesTwoFullGroupsWithoutDuplicatingStudentsOrGrades() {
        val c = course(); repeat(28) { c.students.add(Student(first = "Kind$it", last = "Test")) }
        val id = c.students[0].id; repeat(2) { c.addNote(id, c.lessons[0].id, "+") }; c.addGrade(id, c.lessons[0].id, 1)
        c.arrangeSeats(6, true); assertTrue(c.dualSeats); assertEquals(60, c.seats.size); assertEquals(30, c.students.size); assertTrue(c.activeStudents().all { c.assignedSeatCount(it.id) == 2 })
        assertEquals(c.seats.take(30).map { it.studentId }, c.seats.drop(30).map { it.studentId }); assertEquals(60, c.seats.map { it.x to it.y }.distinct().size); assertEquals(1, c.studentGrades(id).size)
        c.arrangeSeats(6, false); assertFalse(c.dualSeats); assertEquals(30, c.seats.size); assertEquals(1, c.studentGrades(id).size)
    }
    @Test fun versionTwoMigrationDefaultsToSingleSeatsAndKeepsRelationshipsAndStatuses() {
        val c = course(); val id = c.students[0].id; repeat(2) { c.addNote(id, c.lessons[0].id, "o") }; val g = c.addGrade(id, c.lessons[0].id, 3); g.toggleCommunicated(); g.transferredVersion = g.version
        val json = legacyStateJson(AppState(courses = mutableListOf(c), activeCourseId = c.id), 2)
        val restored = Codec.decode(json.toString()); val r = restored.courses.single(); assertEquals(8, restored.schema); assertFalse(r.dualSeats); assertEquals(id, r.seats[0].studentId); assertEquals(g.id, r.grades.single().id); assertTrue(r.grades.single().communicated()); assertTrue(r.grades.single().transferred())
    }
    @Test fun settingIsPerCourseAndBothSeatsReferenceOneStudentAndOneRoundAfterRoundTrip() {
        val c = course(); val other = course(); val id = c.students[0].id; c.setDualSeatMode(true); c.assignSeat(c.seats[2].id, id)
        c.addNote(c.seats[0].studentId!!, c.lessons[0].id, "+"); c.addNote(c.seats[2].studentId!!, c.lessons[0].id, "o")
        val state = Codec.copy(AppState(courses = mutableListOf(c, other)))
        assertTrue(state.courses[0].dualSeats); assertFalse(state.courses[1].dualSeats); assertEquals(2, state.courses[0].assignedSeatCount(id)); assertEquals(2, state.courses[0].students.size); assertEquals(1, state.courses[0].studentRounds(id).size); assertEquals(2, state.courses[0].roundNotes(state.courses[0].openRound(id)!!.id).size)
    }
}
