package de.franke.sitzplan

import org.junit.Assert.*
import org.junit.Test

class NameTest {
    @Test fun duplicateFirstNamesUseLastInitialAndNicknamesHavePriority() {
        val c = Course(); val maxN = Student(first = "Max", last = "Neumann"); val maxM = Student(first = "Max", last = "Müller"); val leo = Student(first = "Leo", last = "Beispiel"); c.students.addAll(listOf(maxN, maxM, leo))
        assertEquals("Max N", c.seatDisplayName(maxN)); assertEquals("Max M", c.seatDisplayName(maxM)); assertEquals("Leo", c.seatDisplayName(leo))
        maxM.nickname = "Maxi"; assertEquals("Maxi", c.seatDisplayName(maxM)); assertEquals("Max N", c.seatDisplayName(maxN)); assertEquals("Max Müller", maxM.name())
        maxM.nickname = ""; maxM.archived = true; assertEquals("Max", c.seatDisplayName(maxN))
    }
    @Test fun identicalInitialsKeepSingleLetterWithoutNumberAndCanBeResolvedWithNickname() {
        val c = Course(); val first = Student(first = "Max", last = "Neumann"); val second = Student(first = "Max", last = "Nolte"); c.students.addAll(listOf(first, second))
        assertEquals(listOf("Max N", "Max N"), c.students.map { c.seatDisplayName(it) }); second.nickname = "Mäxchen"
        assertEquals(listOf("Max N", "Mäxchen"), c.students.map { c.seatDisplayName(it) }); assertFalse(c.students.any { c.seatDisplayName(it).contains("Nr.") })
    }
    @Test fun csvUsesDistinctLastAndFirstColumnsWithOptionalIdAndArbitraryOrder() {
        val data = Csv.students(Csv.parse("ID;Vorname;Nachname\nA7; Anna Maria ; Müller-Lüdenscheidt "), 1, 2, 0)
        assertEquals("Anna Maria", data.single().first); assertEquals("Müller-Lüdenscheidt", data.single().last); assertEquals("A7", data.single().externalId)
        assertEquals("Anna Maria", data.single().seatName()); assertEquals("Anna Maria Müller-Lüdenscheidt", data.single().name())
    }
    @Test fun singleColumnMissingMappingAndSharedColumnAreRejected() {
        val single = Csv.parse("Anzeigename\nAnna Müller")
        assertThrows(IllegalArgumentException::class.java) { Csv.students(single, 0, -1) }
        assertThrows(IllegalArgumentException::class.java) { Csv.students(single, 0, 0) }
        assertThrows(IllegalArgumentException::class.java) { Csv.students(Csv.parse("Nachname;Vorname\nMüller;Anna"), -1, 0) }
    }
    @Test fun blankNameAndMalformedRowRejectEntireImportWithLineNumbers() {
        val error = assertThrows(IllegalArgumentException::class.java) { Csv.students(Csv.parse("Nachname;Vorname\nMüller;Anna\nBeispiel;\n;Ben\nFehler;Clara;Extra"), 1, 0) }
        assertTrue(error.message!!.contains("3, 4, 5")); assertTrue(error.message!!.contains("nichts importiert"))
    }
    @Test fun manualTwoColumnPasteHandlesTabsAndHeaderlessCsv() {
        val tab = Csv.students(Csv.parse("Müller\tAnna Maria\nBeispiel\tBen"), 1, 0, hasHeader = false)
        val csv = Csv.students(Csv.parse("Müller,Anna Maria\nBeispiel,Ben"), 1, 0, hasHeader = false)
        assertEquals(tab.map { it.name() }, csv.map { it.name() }); assertEquals(2, tab.size)
    }
    @Test fun nicknameOverridesOnlySeatDisplayAndCanBeRemoved() {
        val student = Student(first = "Anna Maria", last = "GeheimerNachname")
        val id = student.id; assertEquals("Anna Maria", student.seatName())
        student.nickname = "  Anni  "; assertEquals("Anni", student.seatName()); assertEquals("Anna Maria GeheimerNachname", student.name())
        student.nickname = ""; assertEquals("Anna Maria", student.seatName()); assertEquals(id, student.id)
    }
    @Test fun versionOneMigrationPreservesFullNamesGradesSeatsAndFlagsWithoutGuessing() {
        val c = Course(name = "7a", start = "2026-08-01", end = "2027-07-31"); val student = Student(full = "Anna Maria von Beispiel"); c.students.add(student); c.seats.add(Seat(studentId = student.id)); val lesson = c.ensureLesson("2026-11-27")
        repeat(2) { c.addNote(student.id, lesson.id, "+") }; val grade = c.addGrade(student.id, lesson.id, 2); grade.transferredVersion = grade.version; grade.transferredAt = now()
        val json = legacyStateJson(AppState(courses = mutableListOf(c), activeCourseId = c.id), 1)
        val oldStudent = json.getAsJsonArray("courses")[0].asJsonObject.getAsJsonArray("students")[0].asJsonObject; oldStudent.remove("nickname")
        val oldGrade = json.getAsJsonArray("courses")[0].asJsonObject.getAsJsonArray("grades")[0].asJsonObject; oldGrade.remove("communicatedVersion"); oldGrade.remove("communicatedAt")
        val migrated = Codec.decode(json.toString()); val cc = migrated.courses.single()
        assertEquals(8, migrated.schema); assertEquals(student.id, cc.students.single().id); assertEquals(student.id, cc.seats.single().studentId)
        assertEquals("Anna Maria von Beispiel", cc.students.single().name()); assertEquals("Vorname ergänzen", cc.students.single().seatName())
        assertEquals(2, cc.notes.size); assertEquals(grade.id, cc.grades.single().id); assertTrue(cc.grades.single().transferred()); assertFalse(cc.grades.single().communicated())
    }
    @Test fun nicknameAndCommunicationSurviveStateRoundTripWithoutRenamingStudent() {
        val c = Course(name = "7a", start = "2026-08-01", end = "2027-07-31"); val student = Student(first = "Anna", last = "Müller", nickname = "Anni"); c.students.add(student); val lesson = c.ensureLesson("2026-11-27")
        repeat(2) { c.addNote(student.id, lesson.id, "+") }; c.addGrade(student.id, lesson.id, 1).toggleCommunicated()
        val restored = Codec.copy(AppState(courses = mutableListOf(c))).courses.single()
        assertEquals("Anni", restored.students.single().seatName()); assertEquals("Anna Müller", restored.students.single().name()); assertTrue(restored.grades.single().communicated()); assertNotNull(restored.grades.single().communicatedAt)
    }
}
