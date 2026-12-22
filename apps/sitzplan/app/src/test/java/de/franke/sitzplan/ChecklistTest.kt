package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class ChecklistTest {
    private fun state(): AppState {
        val c = Course(name = "7a", subject = "Mathematik", year = "2026/27", start = "2026-08-01", end = "2027-07-31")
        c.students.addAll(listOf(Student(first = "Anna", last = "Müller", nickname = "Anni"), Student(first = "Ben", last = "Beispiel"), Student(first = "Archiviert", last = "Alt", archived = true)))
        val lesson = c.ensureLesson("2026-11-30"); c.addNote(c.students[0].id, lesson.id, "−", "Bewertungsnotiz"); c.addDirectGrade(c.students[0].id, lesson.id, 5).apply { toggleCommunicated(); transferredVersion = version }; c.setSick(c.students[0].id, lesson.id, true)
        return AppState(courses = mutableListOf(c), activeCourseId = c.id)
    }
    @Test fun rosterCopyContainsOnlyActiveFullNamesAndOwnEmptyRowsWithoutTouchingCourse() {
        val s = state(); val c = s.courses.single(); val before = Codec.gson.toJson(c); val list = s.copyRosterToChecklist(c.id, "Rückläufer")
        assertEquals(listOf("Ben Beispiel", "Anna Müller"), list.entries.map { it.name }); assertTrue(list.entries.all { !it.checked && it.note == "" }); assertEquals(before, Codec.gson.toJson(c)); assertEquals(list.id, s.activeChecklistId)
        assertTrue(list.entries.none { e -> c.students.any { it.id == e.id } }); assertFalse(Codec.gson.toJson(list).contains("Bewertungsnotiz")); assertFalse(Codec.gson.toJson(list).contains("sickness")); Codec.validate(s)
    }
    @Test fun checkAndNoteAreIndependentOfOneAnotherAndOfOtherCopies() {
        val s = state(); val c = s.courses.single(); val first = s.copyRosterToChecklist(c.id, "Rücklauf"); val second = s.copyRosterToChecklist(c.id, "Wandertag"); val row = first.entries.first()
        first.setChecked(row.id, true); first.setNote(row.id, "  Fehlt noch\nMorgen nachfragen  ")
        assertEquals(1, first.checkedCount()); assertEquals("Fehlt noch\nMorgen nachfragen", row.note); assertTrue(second.entries.all { !it.checked && it.note.isEmpty() }); assertEquals(5, c.grades.single().value); assertTrue(c.grades.single().communicated()); assertEquals(1, c.sicknessCount(c.students[0].id))
        first.setChecked(row.id, false); assertTrue(row.note.isNotBlank()); first.setNote(row.id, ""); assertEquals(2, first.entries.size)
    }
    @Test fun copyingExistingChecklistStartsFreshAndUsesNewIds() {
        val s = state(); val first = s.copyRosterToChecklist(s.courses.single().id, "Rücklauf"); first.setChecked(first.entries.first().id, true); first.setNote(first.entries.last().id, "Notiz")
        val copy = s.copyChecklistNames(first.id, "Neuer Rücklauf"); assertEquals(first.entries.map { it.name }, copy.entries.map { it.name }); assertNotEquals(first.id, copy.id); assertTrue(copy.entries.none { row -> first.entries.any { it.id == row.id } }); assertTrue(copy.entries.all { !it.checked && it.note.isEmpty() }); assertEquals(1, first.checkedCount()); Codec.validate(s)
    }
    @Test fun snapshotSurvivesRosterChangesAndDoesNotNeedSourceClassToRemain() {
        val s = state(); val c = s.courses.single(); val list = s.copyRosterToChecklist(c.id, "Wandertag"); val names = list.entries.map { it.name }
        c.students[0].last = "Umbenannt"; c.setStudentArchived(c.students[1].id, true); c.students.add(Student(first = "Clara", last = "Neu")); assertEquals(names, list.entries.map { it.name })
        s.courses.clear(); s.activeCourseId = null; Codec.validate(s); assertEquals(names, s.currentChecklist()!!.entries.map { it.name })
    }
    @Test fun renameAndDeleteAffectOnlySelectedListAndUpdateSelection() {
        val s = state(); val c = s.courses.single(); val before = Codec.gson.toJson(c); val first = s.copyRosterToChecklist(c.id, "Rücklauf"); val second = s.copyRosterToChecklist(c.id, "Wandertag")
        s.renameChecklist(first.id, "Rücklauf Dezember"); assertEquals("Rücklauf Dezember", first.title); s.removeChecklist(second.id); assertEquals(first.id, s.activeChecklistId); s.removeChecklist(first.id); assertTrue(s.checklists.isEmpty()); assertNull(s.activeChecklistId); assertEquals(before, Codec.gson.toJson(c)); Codec.validate(s)
    }
    @Test fun invalidInputAndCorruptReferencesAreRejected() {
        val s = state(); val c = s.courses.single(); assertThrows(IllegalArgumentException::class.java) { s.copyRosterToChecklist(c.id, " ") }; assertTrue(s.checklists.isEmpty())
        val list = s.copyRosterToChecklist(c.id, "Rücklauf"); assertThrows(IllegalArgumentException::class.java) { list.setNote(list.entries.first().id, "x".repeat(2001)) }; assertEquals("", list.entries.first().note)
        s.activeChecklistId = "fremd"; assertThrows(IllegalArgumentException::class.java) { Codec.validate(s) }; s.activeChecklistId = list.id
        list.entries[1].id = list.entries[0].id; assertThrows(IllegalArgumentException::class.java) { Codec.validate(s) }
    }
    @Test fun schemaSevenMigrationKeepsAssessmentAndSicknessAndStartsWithoutChecklists() {
        val s = state(); val c = s.courses.single(); val room = s.saveRoomTemplate(c.id.also { c.seats.add(Seat(studentId = c.students[0].id)) }, "R101"); val old = Codec.gson.toJsonTree(s).asJsonObject
        old.addProperty("schema", 7); old.remove("checklists"); old.remove("activeChecklistId")
        val result = Codec.decode(old.toString()); assertEquals(8, result.schema); assertTrue(result.checklists.isEmpty()); assertEquals(c.notes.single().id, result.courses.single().notes.single().id); assertEquals("Bewertungsnotiz", result.courses.single().notes.single().comment); assertTrue(result.courses.single().grades.single().communicated()); assertEquals(c.sickness.single().id, result.courses.single().sickness.single().id); assertEquals(room.id, result.roomTemplates.single().id)
    }
}
