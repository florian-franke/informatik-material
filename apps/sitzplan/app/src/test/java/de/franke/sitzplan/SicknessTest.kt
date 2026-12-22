package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class SicknessTest {
    private fun course(): Course = Course(name = "7a", start = "2026-08-01", end = "2027-07-31").apply {
        students.add(Student(first = "Anna", last = "Beispiel")); seats.add(Seat(studentId = students.single().id))
        listOf("2026-11-23", "2026-11-26", "2026-11-30", "2026-12-03").forEach { ensureLesson(it) }
    }
    @Test fun previousMeansImmediatelyPreviousLessonRatherThanPreviousCalendarDay() {
        val c = course(); val id = c.students.single().id; c.setSick(id, c.lessons[0].id, true)
        assertEquals(SicknessState.CURRENT, c.sicknessState(id, "2026-11-23")); assertEquals(SicknessState.PREVIOUS, c.sicknessState(id, "2026-11-26")); assertEquals(SicknessState.NONE, c.sicknessState(id, "2026-11-30")); assertEquals(SicknessState.NONE, c.sicknessState(id, null))
    }
    @Test fun renewalCountsDistinctLessonsAndRepeatedMarkingIsIdempotent() {
        val c = course(); val id = c.students.single().id; repeat(3) { c.setSick(id, c.lessons[0].id, true) }; c.setSick(id, c.lessons[1].id, true)
        assertEquals(2, c.sicknessCount(id)); assertEquals(1, c.sicknessCount(id, "2026-11-23")); assertEquals(SicknessState.CURRENT, c.sicknessState(id, "2026-11-26")); assertEquals(SicknessState.PREVIOUS, c.sicknessState(id, "2026-11-30")); assertEquals(SicknessState.NONE, c.sicknessState(id, "2026-12-03")); assertTrue(c.notes.isEmpty()); assertTrue(c.rounds.isEmpty()); assertTrue(c.grades.isEmpty())
    }
    @Test fun allPlansAndTwoSeatsShareOneSicknessRecordAndExistingGradesRemain() {
        val c = course(); val id = c.students.single().id; val grade = c.addDirectGrade(id, c.lessons[0].id, 5); grade.toggleCommunicated(); grade.transferredVersion = grade.version
        val first = c.currentSeatPlan().id; c.addSeatPlan("Computerraum", first); c.setDualSeatMode(true); c.seats.add(Seat(x = 1, studentId = id)); c.setSick(id, c.lessons[0].id, true); c.selectSeatPlan(first); c.setSick(id, c.lessons[0].id, true)
        assertEquals(1, c.sicknessCount(id)); assertEquals(1, c.grades.size); assertTrue(grade.communicated()); assertTrue(grade.transferred()); assertEquals(5, grade.value); assertTrue(c.notes.isEmpty())
    }
    @Test fun removingMistakeRestoresPreviousStatusAndDoesNotDeleteOtherDates() {
        val c = course(); val id = c.students.single().id; c.setSick(id, c.lessons[0].id, true); c.setSick(id, c.lessons[1].id, true); c.setSick(id, c.lessons[1].id, false)
        assertEquals(1, c.sicknessCount(id)); assertEquals(SicknessState.PREVIOUS, c.sicknessState(id, "2026-11-26")); assertEquals(SicknessState.NONE, c.sicknessState(id, "2026-11-30"))
    }
    @Test fun sicknessMakesLessonUsedAndSurvivesScheduleChangeAndArchive() {
        val c = course(); val id = c.students.single().id; val future = c.ensureLesson("2026-12-07", false); c.setSick(id, future.id, true)
        assertTrue(c.lessonUsed(future.id)); c.changeSchedule(listOf(2), "2026-12-01"); assertEquals(future.id, c.lesson(future.id).id)
        c.setStudentArchived(id, true); assertEquals(1, c.sicknessCount(id)); assertThrows(IllegalArgumentException::class.java) { c.setSick(id, c.lessons[0].id, true) }; Codec.validate(AppState(courses = mutableListOf(c)))
    }
    @Test fun mergingDateColumnsDeduplicatesOnlySameStudentAndDate() {
        val c = course(); val id = c.students.single().id; c.setSick(id, c.lessons[0].id, true); val duplicate = c.lessons[1].id; c.setSick(id, duplicate, true)
        c.remapDates(mapOf(duplicate to "2026-11-23")); assertEquals(1, c.sicknessCount(id)); assertTrue(c.isSick(id, "2026-11-23")); Codec.validate(AppState(courses = mutableListOf(c)))
    }
    @Test fun validationRejectsDuplicateAndForeignSicknessReferences() {
        val c = course(); val id = c.students.single().id; c.setSick(id, c.lessons[0].id, true); val state = AppState(courses = mutableListOf(c))
        c.sickness.add(c.sickness.single().copy(id = uid())); assertThrows(IllegalArgumentException::class.java) { Codec.validate(state) }; c.sickness.removeAt(1)
        c.sickness.single().studentId = "fremd"; assertThrows(IllegalArgumentException::class.java) { Codec.validate(state) }
    }
    @Test fun schemaSixMigrationAddsEmptySicknessWithoutLosingOtherData() {
        val c = course(); val id = c.students.single().id; c.addNote(id, c.lessons[0].id, "o", "Anmerkung"); c.addDirectGrade(id, c.lessons[0].id, 4).toggleCommunicated()
        val state = AppState(courses = mutableListOf(c)); val room = state.saveRoomTemplate(c.id, "R101"); val plan = state.createPlanFromRoom(c.id, room.id, "Raum A")
        val old = Codec.gson.toJsonTree(state).asJsonObject; old.addProperty("schema", 6); old.getAsJsonArray("courses")[0].asJsonObject.remove("sickness")
        val restored = Codec.decode(old.toString()); val course = restored.courses.single(); assertEquals(8, restored.schema); assertTrue(course.sickness.isEmpty()); assertEquals("Anmerkung", course.notes.single().comment); assertTrue(course.grades.single().communicated()); assertEquals(plan.id, course.currentSeatPlan().id); assertEquals(room.id, restored.roomTemplates.single().id)
    }
}
