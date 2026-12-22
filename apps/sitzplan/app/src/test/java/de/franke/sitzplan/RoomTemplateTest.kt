package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class RoomTemplateTest {
    private fun state(): AppState {
        val c = Course(name = "7a", start = "2026-08-01", end = "2027-07-31"); val student = Student(first = "Anna", last = "Müller"); c.students.add(student); c.seats.add(Seat(studentId = student.id)); c.ensureLesson("2026-11-27")
        repeat(2) { c.addNote(student.id, c.lessons.single().id, "+") }; c.addGrade(student.id, c.lessons.single().id, 1)
        return AppState(courses = mutableListOf(c), activeCourseId = c.id)
    }
    @Test fun savingPopulatedComputerRoomRemovesAssignmentsAndKeepsSourceData() {
        val s = state(); val c = s.courses.single(); val id = c.students.single().id; c.setDualSeatMode(true); c.seats.add(Seat(x = 3, y = 2, studentId = id)); c.gridColumns = 20
        val before = Codec.gson.toJson(c); val room = s.saveRoomTemplate(c.id, "Computerraum")
        assertTrue(room.dualSeats); assertEquals(20, room.gridColumns); assertEquals(c.seats.map { it.x to it.y }, room.seats.map { it.x to it.y }); assertTrue(room.seats.all { it.studentId == null }); assertTrue(room.seats.none { seat -> c.seats.any { it.id == seat.id } }); assertEquals(before, Codec.gson.toJson(c)); Codec.validate(s)
    }
    @Test fun sameRoomCanBeUsedAcrossClassesWithoutCopyingPupilsOrGrades() {
        val s = state(); val source = s.courses.single(); val room = s.saveRoomTemplate(source.id, "R101"); val target = Course(name = "8b", start = "2026-08-01", end = "2027-07-31"); target.students.add(Student(first = "Ben", last = "Beispiel")); s.courses.add(target)
        val plan = s.createPlanFromRoom(target.id, room.id, "R101"); assertEquals(2, target.seatPlans.size); assertTrue(plan.seats.all { it.studentId == null }); assertEquals(1, target.students.size); assertTrue(target.notes.isEmpty()); assertTrue(target.grades.isEmpty()); assertEquals(1, source.grades.size)
        target.assignSeat(plan.seats.single().id, target.students.single().id); assertEquals(source.students.single().id, source.seats.single().studentId); assertNull(room.seats.single().studentId); Codec.validate(s)
    }
    @Test fun reusedGeometryIsIndependentOfTemplateAndExistingPlan() {
        val s = state(); val c = s.courses.single(); val first = c.currentSeatPlan(); val room = s.saveRoomTemplate(c.id, "R101"); val derived = s.createPlanFromRoom(c.id, room.id, "Leerer Raum")
        c.moveSeat(derived.seats.single().id, 5, 3); assertEquals(0, room.seats.single().x); assertEquals(0, first.seats.single().x); assertNotEquals(room.seats.single().id, derived.seats.single().id)
        s.removeRoomTemplate(room.id); assertEquals(2, c.seatPlans.size); assertEquals(5, c.seats.single().x); assertEquals(1, c.grades.size)
    }
    @Test fun roomNamesAreExplicitAndDoNotOverwriteExistingTemplates() {
        val s = state(); val c = s.courses.single(); val room = s.saveRoomTemplate(c.id, "R101")
        assertThrows(IllegalArgumentException::class.java) { s.saveRoomTemplate(c.id, "r101") }; assertThrows(IllegalArgumentException::class.java) { s.saveRoomTemplate(c.id, " ") }
        s.renameRoomTemplate(room.id, "Labor"); assertEquals("Labor", room.name); assertEquals("Sitzplan 1", c.currentSeatPlan().name)
        c.addSeatPlan("Leer"); assertThrows(IllegalArgumentException::class.java) { s.saveRoomTemplate(c.id, "Ohne Plätze") }; assertEquals(1, s.roomTemplates.size)
    }
    @Test fun validationRejectsStudentReferencesAndDuplicatePositionsInsideTemplates() {
        val s = state(); val c = s.courses.single(); val room = s.saveRoomTemplate(c.id, "R101"); room.seats.single().studentId = c.students.single().id
        assertThrows(IllegalArgumentException::class.java) { Codec.validate(s) }; room.seats.single().studentId = null; Codec.validate(s)
        room.seats.add(Seat(x = 0, y = 0)); assertThrows(IllegalArgumentException::class.java) { Codec.validate(s) }
    }
    @Test fun versionFourMigrationPreservesMultiplePlansAndStartsWithNoRoomTemplates() {
        val s = state(); val c = s.courses.single(); val second = c.addSeatPlan("Raum B", c.currentSeatPlan().id); c.grades.single().toggleCommunicated()
        val old = Codec.gson.toJsonTree(s).asJsonObject; old.addProperty("schema", 4); old.remove("roomTemplates")
        val restored = Codec.decode(old.toString()); assertEquals(8, restored.schema); assertTrue(restored.roomTemplates.isEmpty()); assertEquals(2, restored.courses.single().seatPlans.size); assertEquals(second.id, restored.courses.single().currentSeatPlan().id); assertEquals(c.grades.single().id, restored.courses.single().grades.single().id); assertTrue(restored.courses.single().grades.single().communicated())
    }
}
