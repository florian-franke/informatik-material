package de.franke.sitzplan

import com.google.gson.Gson
import com.google.gson.GsonBuilder
import com.google.gson.JsonArray
import com.google.gson.JsonObject
import com.google.gson.JsonParser
import java.time.LocalDate
import java.util.UUID

fun uid(): String = UUID.randomUUID().toString()
fun now(): Long = System.currentTimeMillis()

data class Settings(
    var codes: MutableList<String> = mutableListOf("z", "y", "x", "w", "v", "u"),
    var rules: MutableMap<String, MutableList<Int>> = defaultRules(),
    var suggestions: Boolean = true,
    var autoSuggest: Boolean = true,
    var reopenSuggest: Boolean = true,
    var timeoutMinutes: Int = 5,
    var rememberZoom: Boolean = false
)

fun defaultRules(): MutableMap<String, MutableList<Int>> = linkedMapOf(
    "300" to mutableListOf(1), "210" to mutableListOf(1, 2), "201" to mutableListOf(),
    "120" to mutableListOf(2), "111" to mutableListOf(), "102" to mutableListOf(),
    "030" to mutableListOf(2, 3), "021" to mutableListOf(3), "012" to mutableListOf(4),
    "003" to mutableListOf(5, 6)
)
val ruleLabels = linkedMapOf("300" to "+ + +", "210" to "+ + o", "201" to "+ + −", "120" to "+ o o", "111" to "+ o −", "102" to "+ − −", "030" to "o o o", "021" to "o o −", "012" to "o − −", "003" to "− − −")

data class Student(var id: String = uid(), var first: String = "", var last: String = "", var full: String = "", var externalId: String = "", var archived: Boolean = false, var nickname: String = "") {
    // full is retained solely for lossless migration of one-column names from 1.0.
    fun name(): String = if (first.isNotBlank() && last.isNotBlank()) "$first $last".trim() else full.ifBlank { "$first $last".trim() }
    fun seatName(): String = nickname.trim().ifBlank { first.trim().ifBlank { "Vorname ergänzen" } }
    fun sortName(): String = if (last.isNotBlank()) "$last $first".trim() else full.ifBlank { first }
}
data class Seat(var id: String = uid(), var x: Int = 0, var y: Int = 0, var studentId: String? = null)
data class SeatPlan(
    var id: String = uid(), var name: String = "Sitzplan 1",
    var gridColumns: Int = 12, var gridRows: Int = 10,
    var seats: MutableList<Seat> = mutableListOf(), var dualSeats: Boolean = false,
    var zoom: Float = 1f, var panX: Float = 0f, var panY: Float = 0f
)
data class Lesson(var id: String = uid(), var date: String = "", var special: Boolean = false)
data class Sickness(var id: String = uid(), var studentId: String = "", var lessonId: String = "", var createdAt: Long = now())
enum class SicknessState { NONE, CURRENT, PREVIOUS }
data class Schedule(var id: String = uid(), var from: String = "", var until: String = "", var days: MutableList<Int> = mutableListOf())
data class Round(var id: String = uid(), var studentId: String = "", var createdAt: Long = now(), var review: Boolean = false)
data class Observation(var id: String = uid(), var roundId: String = "", var lessonId: String = "", var symbol: String = "+", var sequence: Long = 0, var createdAt: Long = now(), var comment: String = "")
data class Grade(var id: String = uid(), var roundId: String = "", var lessonId: String = "", var value: Int = 1, var version: Int = 1, var transferredVersion: Int = 0, var transferredAt: Long? = null, var createdAt: Long = now(), var modifiedAt: Long = now(), var communicatedVersion: Int = 0, var communicatedAt: Long? = null) {
    fun transferred(): Boolean = transferredVersion == version
    fun communicated(): Boolean = communicatedVersion == version
    fun toggleCommunicated() { communicatedVersion = if (communicated()) 0 else version; communicatedAt = if (communicated()) now() else null }
}
data class Course(
    var id: String = uid(), var name: String = "", var subject: String = "", var year: String = "",
    var start: String = "", var end: String = "",
    var students: MutableList<Student> = mutableListOf(),
    var schedules: MutableList<Schedule> = mutableListOf(), var excludedDates: MutableList<String> = mutableListOf(),
    var lessons: MutableList<Lesson> = mutableListOf(), var rounds: MutableList<Round> = mutableListOf(),
    var notes: MutableList<Observation> = mutableListOf(), var grades: MutableList<Grade> = mutableListOf(), var sickness: MutableList<Sickness> = mutableListOf(),
    var seatPlans: MutableList<SeatPlan> = mutableListOf(SeatPlan()), var activeSeatPlanId: String? = null
) {
    fun currentSeatPlan(): SeatPlan = if (activeSeatPlanId == null) seatPlans.first() else seatPlans.first { it.id == activeSeatPlanId }
    // Geometry access always delegates to the selected plan; assessments remain on the course.
    var seats: MutableList<Seat>
        get() = currentSeatPlan().seats
        set(value) { currentSeatPlan().seats = value }
    var gridColumns: Int
        get() = currentSeatPlan().gridColumns
        set(value) { currentSeatPlan().gridColumns = value }
    var gridRows: Int
        get() = currentSeatPlan().gridRows
        set(value) { currentSeatPlan().gridRows = value }
    var dualSeats: Boolean
        get() = currentSeatPlan().dualSeats
        set(value) { currentSeatPlan().dualSeats = value }
    var zoom: Float
        get() = currentSeatPlan().zoom
        set(value) { currentSeatPlan().zoom = value }
    var panX: Float
        get() = currentSeatPlan().panX
        set(value) { currentSeatPlan().panX = value }
    var panY: Float
        get() = currentSeatPlan().panY
        set(value) { currentSeatPlan().panY = value }
    fun selectSeatPlan(id: String) { require(seatPlans.any { it.id == id }) { "Dieser Sitzplan existiert nicht mehr." }; activeSeatPlanId = id }
    fun addSeatPlan(name: String, copyFrom: String? = null): SeatPlan {
        require(seatPlans.size < 100) { "Höchstens 100 Sitzpläne pro Klasse." }
        val label = checkedPlanName(name)
        val plan = if (copyFrom == null) SeatPlan(name = label) else seatPlans.first { it.id == copyFrom }.let { source ->
            source.copy(id = uid(), name = label, seats = source.seats.map { it.copy(id = uid()) }.toMutableList(), zoom = 1f, panX = 0f, panY = 0f)
        }
        seatPlans.add(plan); activeSeatPlanId = plan.id; return plan
    }
    private fun checkedPlanName(name: String, exceptId: String? = null): String = name.trim().also { label ->
        require(label.isNotBlank() && label.length <= 80) { "Bitte einen Sitzplannamen mit 1 bis 80 Zeichen eingeben." }
        require(seatPlans.none { it.id != exceptId && it.name.equals(label, true) }) { "Ein Sitzplan mit diesem Namen existiert bereits." }
    }
    fun renameSeatPlan(id: String, name: String) { val plan = seatPlans.first { it.id == id }; plan.name = checkedPlanName(name, id) }
    fun removeSeatPlan(id: String) {
        require(seatPlans.size > 1) { "Mindestens ein Sitzplan muss erhalten bleiben." }
        val plan = seatPlans.first { it.id == id }; val wasActive = currentSeatPlan().id == id
        seatPlans.remove(plan); if (wasActive) activeSeatPlanId = seatPlans.first().id
    }
    fun setStudentArchived(id: String, archived: Boolean) {
        student(id).archived = archived
        if (archived) seatPlans.forEach { plan -> plan.seats.filter { it.studentId == id }.forEach { it.studentId = null } }
    }
    fun student(id: String): Student = students.first { it.id == id }
    fun seatDisplayName(student: Student): String {
        val base = student.seatName()
        if (student.nickname.isNotBlank() || student.first.isBlank()) return base
        val duplicate = students.any { !it.archived && it.id != student.id && it.first.trim().equals(student.first.trim(), true) }
        val initial = student.last.trim().take(1).uppercase(java.util.Locale.ROOT)
        return base + if (duplicate && initial.isNotEmpty()) " $initial" else ""
    }
    fun activeStudents(): List<Student> = students.filterNot { it.archived }.sortedWith(compareBy(String.CASE_INSENSITIVE_ORDER) { it.sortName() })
    fun lesson(id: String): Lesson = lessons.first { it.id == id }
    fun grade(round: Round): Grade? = grades.firstOrNull { it.roundId == round.id }
    fun studentRounds(studentId: String): List<Round> = rounds.filter { it.studentId == studentId }.sortedBy { it.createdAt }
    fun openRound(studentId: String): Round? = studentRounds(studentId).lastOrNull { grade(it) == null }
    fun studentGrades(studentId: String): List<Grade> = grades.filter { g -> rounds.any { it.id == g.roundId && it.studentId == studentId } }.sortedWith(compareBy<Grade> { lesson(it.lessonId).date }.thenBy { it.createdAt })
    fun roundNotes(roundId: String): List<Observation> = notes.filter { it.roundId == roundId }.sortedWith(compareBy<Observation> { lesson(it.lessonId).date }.thenBy { it.sequence })
    fun lessonUsed(id: String): Boolean = notes.any { it.lessonId == id } || grades.any { it.lessonId == id } || sickness.any { it.lessonId == id }
    fun isSick(studentId: String, date: String?): Boolean = date != null && sickness.any { it.studentId == studentId && lesson(it.lessonId).date == date }
    fun sicknessCount(studentId: String, throughDate: String? = null): Int = sickness.count { it.studentId == studentId && (throughDate == null || lesson(it.lessonId).date <= throughDate) }
    fun sicknessState(studentId: String, date: String?): SicknessState {
        if (date == null) return SicknessState.NONE
        if (isSick(studentId, date)) return SicknessState.CURRENT
        val previous = lessons.map { it.date }.filter { it < date }.maxOrNull()
        return if (isSick(studentId, previous)) SicknessState.PREVIOUS else SicknessState.NONE
    }
    fun setSick(studentId: String, lessonId: String, sick: Boolean) {
        val pupil = student(studentId); lesson(lessonId)
        if (sick) { require(!pupil.archived) { "Der Schüler ist archiviert." }; if (sickness.none { it.studentId == studentId && it.lessonId == lessonId }) sickness.add(Sickness(studentId = studentId, lessonId = lessonId)) }
        else sickness.removeAll { it.studentId == studentId && it.lessonId == lessonId }
    }
    fun targetDate(today: LocalDate): String? = lessons.map { it.date }.filter { it <= today.toString() }.maxOrNull()
    fun ensureLesson(date: String, special: Boolean = true): Lesson {
        requireDate(date)
        return lessons.firstOrNull { it.date == date } ?: Lesson(date = date, special = special).also { lessons.add(it) }
    }
    private fun checkedComment(value: String): String { require(value.length <= 2000) { "Eine Anmerkung darf höchstens 2000 Zeichen enthalten." }; return value.trim() }
    fun setNoteComment(id: String, comment: String) { val text = checkedComment(comment); notes.first { it.id == id }.comment = text }
    fun addNote(studentId: String, lessonId: String, symbol: String, comment: String = ""): Observation {
        val commentText = checkedComment(comment)
        require(symbol in listOf("+", "o", "−")) { "Unbekanntes Symbol." }
        require(!student(studentId).archived) { "Der Schüler ist archiviert." }
        lesson(lessonId)
        val round = openRound(studentId) ?: if (studentGrades(studentId).isEmpty()) {
            Round(studentId = studentId).also { rounds.add(it) }
        } else error("Bitte zuerst einen weiteren Durchgang beginnen.")
        return Observation(roundId = round.id, lessonId = lessonId, symbol = symbol, sequence = (notes.maxOfOrNull { it.sequence } ?: 0) + 1, comment = commentText).also { notes.add(it) }
    }
    fun startRound(studentId: String): Round {
        student(studentId)
        require(openRound(studentId) == null) { "Es gibt bereits einen offenen Durchgang." }
        return Round(studentId = studentId, createdAt = maxOf(now(), (rounds.maxOfOrNull { it.createdAt } ?: 0) + 1)).also { rounds.add(it) }
    }
    fun addGrade(studentId: String, lessonId: String, value: Int): Grade {
        require(value in 1..6) { "Die Note muss zwischen 1 und 6 liegen." }
        lesson(lessonId)
        val round = openRound(studentId) ?: error("Kein offener Durchgang.")
        require(roundNotes(round.id).size >= 2) { "Für eine neue Note sind mindestens zwei Notizen erforderlich." }
        return Grade(roundId = round.id, lessonId = lessonId, value = value).also { grades.add(it) }
    }
    fun editNote(id: String, symbol: String) {
        require(symbol in listOf("+", "o", "−"))
        val note = notes.first { it.id == id }; note.symbol = symbol
        rounds.first { it.id == note.roundId }.let { if (grade(it) != null) it.review = true }
    }
    fun moveNoteDate(id: String, date: String) { val note = notes.first { it.id == id }; note.lessonId = ensureLesson(date).id }
    fun moveGradeDate(id: String, date: String) { val grade = grades.first { it.id == id }; grade.lessonId = ensureLesson(date).id }
    fun addDirectGrade(studentId: String, lessonId: String, value: Int): Grade {
        require(value in 1..6); require(!student(studentId).archived) { "Der Schüler ist archiviert." }; lesson(lessonId)
        val round = openRound(studentId) ?: Round(studentId = studentId, createdAt = maxOf(now(), (rounds.maxOfOrNull { it.createdAt } ?: 0) + 1)).also { rounds.add(it) }
        return Grade(roundId = round.id, lessonId = lessonId, value = value).also { grades.add(it) }
    }
    fun removeNote(id: String) {
        val note = notes.first { it.id == id }
        rounds.first { it.id == note.roundId }.let { if (grade(it) != null) it.review = true }
        notes.remove(note)
    }
    fun editGrade(id: String, value: Int) {
        require(value in 1..6)
        val grade = grades.first { it.id == id }
        if (grade.value != value) { grade.value = value; grade.version++; grade.modifiedAt = now() }
    }
    fun deleteGrade(id: String) {
        val grade = grades.first { it.id == id }
        val round = rounds.first { it.id == grade.roundId }
        val others = studentRounds(round.studentId).filter { it.id != round.id && this.grade(it) == null }
        require(others.isEmpty() || others.all { roundNotes(it.id).isEmpty() }) { "Im nächsten Durchgang existieren bereits Notizen. Korrigiere die bestehende Note stattdessen." }
        rounds.removeAll(others.toSet()); grades.remove(grade)
    }
    fun assignSeat(seatId: String, studentId: String?) {
        val seat = seats.first { it.id == seatId }
        if (studentId != null) require(!student(studentId).archived)
        if (seat.studentId == studentId) return
        if (dualSeats) {
            require(studentId == null || assignedSeatCount(studentId) < seatLimit()) { "Dieser Schüler hat bereits zwei Sitzplätze. Bitte zuerst eine Zuordnung freigeben oder einen vorhandenen Sitzplatz verschieben." }
            seat.studentId = studentId
            return
        }
        val other = seats.firstOrNull { it.id != seatId && it.studentId == studentId && studentId != null }
        other?.studentId = seat.studentId; seat.studentId = studentId
    }
    fun seatLimit(): Int = if (dualSeats) 2 else 1
    fun assignedSeatCount(studentId: String): Int = seats.count { it.studentId == studentId }
    fun selectableStudents(seatId: String): List<Student> {
        val current = seats.first { it.id == seatId }.studentId
        return activeStudents().filter { !dualSeats || it.id == current || assignedSeatCount(it.id) < seatLimit() }
    }
    fun setDualSeatMode(enabled: Boolean) {
        require(enabled || seats.mapNotNull { it.studentId }.groupingBy { it }.eachCount().values.none { it > 1 }) { "Zum Ausschalten bitte zuerst die zweiten Sitzplatz-Zuordnungen leeren oder die zusätzlichen Plätze entfernen. Vorhandene Zuordnungen wurden nicht geändert." }
        dualSeats = enabled
    }
    // Replaces positions only after the UI's explicit redistribution confirmation.
    fun arrangeSeats(width: Int, twoSeats: Boolean = dualSeats) {
        require(width in 1..60) { "Bitte zwischen 1 und 60 Sitzplätzen pro Reihe wählen." }
        val pupils = activeStudents()
        val assignments = if (twoSeats) pupils + pupils else pupils
        val rows = (assignments.size + width - 1) / width
        require(rows <= 60) { "Dafür werden mehr als 60 Reihen benötigt. Bitte mehr Sitzplätze pro Reihe wählen." }
        val arranged = assignments.mapIndexed { i, pupil -> Seat(x = i % width, y = i / width, studentId = pupil.id) }.toMutableList()
        gridColumns = maxOf(width, 8); gridRows = maxOf(rows, 6); dualSeats = twoSeats; seats = arranged
    }
    fun moveSeat(seatId: String, x: Int, y: Int) {
        require(x in 0 until gridColumns && y in 0 until gridRows) { "Außerhalb des Rasters." }
        val seat = seats.first { it.id == seatId }
        val other = seats.firstOrNull { it.id != seat.id && it.x == x && it.y == y }
        if (other != null) { other.x = seat.x; other.y = seat.y }
        seat.x = x; seat.y = y
    }
    fun generatedDates(from: String, until: String, days: List<Int>): List<String> {
        val a = requireDate(from); val b = requireDate(until)
        require(!b.isBefore(a) && b <= a.plusYears(2)) { "Bitte einen Zeitraum von höchstens zwei Jahren angeben." }
        require(days.isNotEmpty() && days.all { it in 1..7 }) { "Mindestens einen Unterrichtstag auswählen." }
        return generateSequence(a) { it.plusDays(1) }.takeWhile { it <= b }.filter { it.dayOfWeek.value in days && it.toString() !in excludedDates }.map { it.toString() }.toList()
    }
    fun changeSchedule(days: List<Int>, today: String) {
        requireDate(today)
        val from = maxOf(start, today)
        require(from <= end) { "Das Schuljahr ist bereits beendet." }
        val dates = generatedDates(from, end, days)
        schedules.forEach { if (it.until >= from && it.from < from) it.until = requireDate(from).minusDays(1).toString() }
        schedules.removeAll { it.from >= from }
        schedules.add(Schedule(from = from, until = end, days = days.toMutableList()))
        lessons.removeAll { it.date >= from && !it.special && !lessonUsed(it.id) && it.date !in dates }
        dates.forEach { ensureLesson(it, false) }
    }
    fun remapDates(mapping: Map<String, String>) {
        mapping.forEach { (id, date) -> lesson(id); requireDate(date) }
        mapping.forEach { (id, date) -> lesson(id).date = date }
        lessons.groupBy { it.date }.values.forEach { same ->
            val keep = same.first()
            same.drop(1).forEach { duplicate ->
                notes.filter { it.lessonId == duplicate.id }.forEach { it.lessonId = keep.id }
                grades.filter { it.lessonId == duplicate.id }.forEach { it.lessonId = keep.id }
                sickness.filter { it.lessonId == duplicate.id }.forEach { it.lessonId = keep.id }
                keep.special = keep.special || duplicate.special
                lessons.remove(duplicate)
            }
        }
        val seen = mutableSetOf<Pair<String, String>>()
        sickness.removeAll { !seen.add(it.studentId to it.lessonId) }
    }
    fun correctDates(mapping: Map<String, String>, days: List<Int>) {
        remapDates(mapping)
        schedules.clear(); schedules.add(Schedule(from = start, until = end, days = days.toMutableList()))
        generatedDates(start, end, days).forEach { ensureLesson(it, false) }
    }
}

data class ChecklistEntry(var id: String = uid(), var name: String = "", var checked: Boolean = false, var note: String = "")
data class Checklist(var id: String = uid(), var title: String = "", var sourceLabel: String = "", var createdAt: Long = now(), var entries: MutableList<ChecklistEntry> = mutableListOf()) {
    fun checkedCount(): Int = entries.count { it.checked }
    fun setChecked(entryId: String, value: Boolean) { entries.first { it.id == entryId }.checked = value }
    fun setNote(entryId: String, value: String) { require(value.length <= 2000) { "Eine Notiz darf höchstens 2000 Zeichen enthalten." }; entries.first { it.id == entryId }.note = value.trim() }
}
data class AppState(var schema: Int = 8, var revision: Long = 0, var activeCourseId: String? = null, var settings: Settings = Settings(), var courses: MutableList<Course> = mutableListOf(), var roomTemplates: MutableList<SeatPlan> = mutableListOf(), var checklists: MutableList<Checklist> = mutableListOf(), var activeChecklistId: String? = null) {
    fun course(id: String): Course = courses.first { it.id == id }
    fun checklist(id: String): Checklist = checklists.first { it.id == id }
    fun currentChecklist(): Checklist? = activeChecklistId?.let { checklist(it) } ?: checklists.firstOrNull()
    private fun checklistTitle(value: String): String = value.trim().also { require(it.isNotBlank() && it.length <= 100) { "Bitte eine Bezeichnung mit 1 bis 100 Zeichen eingeben." } }
    fun copyRosterToChecklist(courseId: String, title: String): Checklist {
        require(checklists.size < 200) { "Höchstens 200 Abhaklisten." }; val label = checklistTitle(title); val source = course(courseId); val pupils = source.activeStudents()
        require(pupils.isNotEmpty()) { "Die Klasse enthält noch keine aktiven Schüler." }
        val result = Checklist(title = label, sourceLabel = listOf(source.name, source.subject, source.year).filter { it.isNotBlank() }.joinToString(" · "), entries = pupils.map { ChecklistEntry(name = it.name()) }.toMutableList())
        checklists.add(result); activeChecklistId = result.id; return result
    }
    fun copyChecklistNames(id: String, title: String): Checklist {
        require(checklists.size < 200) { "Höchstens 200 Abhaklisten." }; val label = checklistTitle(title); val source = checklist(id)
        val result = Checklist(title = label, sourceLabel = source.sourceLabel, entries = source.entries.map { ChecklistEntry(name = it.name) }.toMutableList())
        checklists.add(result); activeChecklistId = result.id; return result
    }
    fun renameChecklist(id: String, title: String) { val label = checklistTitle(title); checklist(id).title = label }
    fun removeChecklist(id: String) { val target = checklist(id); checklists.remove(target); if (activeChecklistId == id) activeChecklistId = checklists.firstOrNull()?.id }
    private fun checkedRoomName(name: String, exceptId: String? = null): String = name.trim().also { label ->
        require(label.isNotBlank() && label.length <= 80) { "Bitte einen Raumnamen mit 1 bis 80 Zeichen eingeben." }
        require(roomTemplates.none { it.id != exceptId && it.name.equals(label, true) }) { "Eine Raumvorlage mit diesem Namen existiert bereits." }
    }
    fun saveRoomTemplate(courseId: String, name: String): SeatPlan {
        require(roomTemplates.size < 100) { "Höchstens 100 Raumvorlagen." }
        val label = checkedRoomName(name); val source = course(courseId).currentSeatPlan()
        require(source.seats.isNotEmpty()) { "Bitte zuerst Sitzplätze im Raum anlegen." }
        val template = source.copy(id = uid(), name = label, seats = source.seats.map { it.copy(id = uid(), studentId = null) }.toMutableList(), zoom = 1f, panX = 0f, panY = 0f)
        roomTemplates.add(template); return template
    }
    fun renameRoomTemplate(id: String, name: String) { val template = roomTemplates.first { it.id == id }; template.name = checkedRoomName(name, id) }
    fun removeRoomTemplate(id: String) { require(roomTemplates.removeAll { it.id == id }) { "Diese Raumvorlage existiert nicht mehr." } }
    fun createPlanFromRoom(courseId: String, roomId: String, name: String): SeatPlan {
        val source = roomTemplates.first { it.id == roomId }
        require(source.seats.all { it.studentId == null }) { "Raumvorlagen dürfen keine Schülerzuordnungen enthalten." }
        val target = course(courseId).addSeatPlan(name)
        target.gridColumns = source.gridColumns; target.gridRows = source.gridRows; target.dualSeats = source.dualSeats
        target.seats = source.seats.map { it.copy(id = uid(), studentId = null) }.toMutableList()
        return target
    }
}

object Codec {
    val gson: Gson = GsonBuilder().disableHtmlEscaping().create()
    fun encode(state: AppState): String = gson.toJson(state)
    fun decode(json: String): AppState = try {
        val root = JsonParser.parseString(json).asJsonObject
        val version = root.get("schema").asInt
        require(version in 1..8) { "Nicht unterstützte Dateiversion." }
        if (version < 4) {
            root.getAsJsonArray("courses").forEach { item ->
                val course = item.asJsonObject
                val plan = JsonObject().apply { addProperty("id", uid()); addProperty("name", "Sitzplan 1") }
                listOf("gridColumns", "gridRows", "seats", "dualSeats", "zoom", "panX", "panY").forEach { field -> course.remove(field)?.let { plan.add(field, it) } }
                if (version < 3) plan.addProperty("dualSeats", false)
                course.add("seatPlans", JsonArray().apply { add(plan) }); course.addProperty("activeSeatPlanId", plan.get("id").asString)
            }
        }
        if (version < 5) { root.add("roomTemplates", JsonArray()); root.addProperty("schema", 5) }
        if (version < 6) {
            root.getAsJsonArray("courses").forEach { item -> item.asJsonObject.getAsJsonArray("notes")?.forEach { it.asJsonObject.addProperty("comment", "") } }
            root.addProperty("schema", 6)
        }
        if (version < 7) { root.getAsJsonArray("courses").forEach { it.asJsonObject.add("sickness", JsonArray()) }; root.addProperty("schema", 7) }
        if (version < 8) { root.add("checklists", JsonArray()); root.add("activeChecklistId", com.google.gson.JsonNull.INSTANCE); root.addProperty("schema", 8) }
        gson.fromJson(root, AppState::class.java).also { validate(it) }
    } catch (e: Exception) { throw IllegalArgumentException("Der Datenbestand ist ungültig oder hat ein nicht unterstütztes Format.", e) }
    fun copy(state: AppState): AppState = decode(encode(state))
    fun validate(state: AppState) {
        require(state.schema == 8) { "Nicht unterstützte Dateiversion." }
        val settings = state.settings
        require(settings.codes.size == 6 && settings.codes.distinct().size == 6 && settings.codes.all { it.length == 1 && it[0] in 'a'..'z' && it != "o" })
        require(settings.rules.keys == defaultRules().keys)
        require(settings.rules.values.all { it.size <= 2 && it.distinct().size == it.size && it.all { n -> n in 1..6 } })
        require(settings.timeoutMinutes in 1..60)
        require(state.courses.size <= 200)
        val allIds = mutableSetOf<String>()
        fun unique(id: String) { require(id.isNotBlank() && allIds.add(id)) { "Doppelte oder leere ID." } }
        require(state.roomTemplates.size <= 100)
        require(state.roomTemplates.map { it.name.lowercase(java.util.Locale.ROOT) }.distinct().size == state.roomTemplates.size)
        state.roomTemplates.forEach { room ->
            unique(room.id); require(room.name.isNotBlank() && room.name.length <= 80)
            require(room.gridColumns in 1..60 && room.gridRows in 1..60)
            val positions = mutableSetOf<Pair<Int, Int>>()
            room.seats.forEach { seat -> unique(seat.id); require(seat.studentId == null) { "Eine Raumvorlage enthält Schülerdaten." }; require(seat.x in 0 until room.gridColumns && seat.y in 0 until room.gridRows && positions.add(seat.x to seat.y)) }
            require(room.zoom.isFinite() && room.zoom in 0.2f..8f && room.panX.isFinite() && room.panY.isFinite())
        }
        require(state.checklists.size <= 200)
        require(state.activeChecklistId == null || state.checklists.any { it.id == state.activeChecklistId })
        state.checklists.forEach { list ->
            unique(list.id); require(list.title.isNotBlank() && list.title.length <= 100 && list.sourceLabel.isNotBlank() && list.createdAt >= 0)
            require(list.entries.size in 1..1000)
            list.entries.forEach { entry -> unique(entry.id); require(entry.name.isNotBlank() && entry.note.length <= 2000) }
        }
        state.courses.forEach { c ->
            unique(c.id); require(c.name.isNotBlank()); require(c.students.size <= 1000)
            require(c.seatPlans.size in 1..100)
            require(c.activeSeatPlanId == null || c.seatPlans.any { it.id == c.activeSeatPlanId })
            require(c.seatPlans.map { it.name.lowercase(java.util.Locale.ROOT) }.distinct().size == c.seatPlans.size)
            require(requireDate(c.start) <= requireDate(c.end))
            require(c.lessons.map { it.date }.distinct().size == c.lessons.size)
            c.students.forEach { unique(it.id); require(it.name().isNotBlank()) }
            val studentIds = c.students.map { it.id }.toSet()
            c.seatPlans.forEach { plan ->
                unique(plan.id); require(plan.name.isNotBlank() && plan.name.length <= 80)
                require(plan.gridColumns in 1..60 && plan.gridRows in 1..60)
                val assigned = mutableMapOf<String, Int>(); val positions = mutableSetOf<Pair<Int, Int>>()
                plan.seats.forEach { s ->
                    unique(s.id); require(s.x in 0 until plan.gridColumns && s.y in 0 until plan.gridRows); require(positions.add(s.x to s.y))
                    s.studentId?.let { id ->
                        require(id in studentIds && !c.student(id).archived)
                        assigned[id] = (assigned[id] ?: 0) + 1
                        require(assigned.getValue(id) <= if (plan.dualSeats) 2 else 1) { "Die Zahl der zugeordneten Sitzplätze überschreitet die Sitzplan-Einstellung." }
                    }
                }
                require(plan.zoom.isFinite() && plan.zoom in 0.2f..8f && plan.panX.isFinite() && plan.panY.isFinite())
            }
            c.lessons.forEach { unique(it.id); requireDate(it.date) }
            c.schedules.forEach { unique(it.id); require(requireDate(it.from) <= requireDate(it.until)); require(it.days.isNotEmpty() && it.days.all { d -> d in 1..7 }) }
            c.excludedDates.forEach { requireDate(it) }
            c.rounds.forEach { unique(it.id); require(it.studentId in studentIds) }
            val roundIds = c.rounds.map { it.id }.toSet(); val lessonIds = c.lessons.map { it.id }.toSet()
            c.sickness.forEach { unique(it.id); require(it.studentId in studentIds && it.lessonId in lessonIds && it.createdAt >= 0) }
            require(c.sickness.map { it.studentId to it.lessonId }.distinct().size == c.sickness.size) { "Doppelte Krankmeldung für denselben Schüler und Termin." }
            c.notes.forEach { unique(it.id); require(it.roundId in roundIds && it.lessonId in lessonIds); require(it.symbol in listOf("+", "o", "−")); require(it.sequence >= 0); require(it.comment.length <= 2000) { "Eine Anmerkung ist zu lang." } }
            require(c.notes.map { it.sequence }.distinct().size == c.notes.size)
            require(c.grades.map { it.roundId }.distinct().size == c.grades.size)
            c.grades.forEach { unique(it.id); require(it.roundId in roundIds && it.lessonId in lessonIds && it.value in 1..6 && it.version >= 1 && it.transferredVersion in 0..it.version && it.communicatedVersion in 0..it.version) }
            c.students.forEach { s -> require(c.studentRounds(s.id).count { c.grade(it) == null } <= 1) }
        }
        require(state.activeCourseId == null || state.courses.any { it.id == state.activeCourseId })
    }
}

fun requireDate(value: String): LocalDate {
    val d = LocalDate.parse(value); require(d.toString() == value) { "Datum im Format JJJJ-MM-TT erwartet." }; return d
}

fun suggestion(course: Course, studentId: String, settings: Settings): List<Int> {
    if (!settings.suggestions) return emptyList()
    val round = course.openRound(studentId) ?: return emptyList()
    val notes = course.roundNotes(round.id).takeLast(3)
    if (notes.size != 3) return emptyList()
    val key = listOf("+", "o", "−").joinToString("") { symbol -> notes.count { it.symbol == symbol }.toString() }
    return settings.rules[key]?.toList() ?: emptyList()
}

data class CsvPreview(val headers: List<String>, val rows: List<List<String>>)
object Csv {
    fun parse(text: String): CsvPreview {
        require(text.length <= 5_000_000) { "Die CSV-Datei ist zu groß." }
        val input = text.removePrefix("\uFEFF")
        val first = input.lineSequence().firstOrNull().orEmpty()
        fun count(delimiter: Char): Int { var quoted = false; return first.count { if (it == '"') quoted = !quoted; it == delimiter && !quoted } }
        val delimiter = if (count('\t') > maxOf(count(';'), count(','))) '\t' else if (count(';') >= count(',')) ';' else ','
        val rows = mutableListOf<List<String>>(); var row = mutableListOf<String>(); val cell = StringBuilder(); var quoted = false; var i = 0
        fun finishCell() { row.add(cell.toString().trim()); cell.clear() }
        fun finishRow() { finishCell(); if (row.any { it.isNotBlank() }) rows.add(row); row = mutableListOf() }
        while (i < input.length) {
            val ch = input[i]
            when {
                ch == '"' && quoted && i + 1 < input.length && input[i + 1] == '"' -> { cell.append('"'); i++ }
                ch == '"' -> quoted = !quoted
                ch == delimiter && !quoted -> finishCell()
                (ch == '\n' || ch == '\r') && !quoted -> { finishRow(); if (ch == '\r' && i + 1 < input.length && input[i + 1] == '\n') i++ }
                else -> cell.append(ch)
            }
            i++
        }
        require(!quoted) { "Ein Anführungszeichen in der CSV-Datei ist nicht geschlossen." }
        if (cell.isNotEmpty() || row.isNotEmpty()) finishRow()
        require(rows.isNotEmpty()) { "Die CSV-Datei enthält keine Daten." }
        require(rows.size <= 1001) { "Höchstens 1000 Schüler pro Klasse." }
        return CsvPreview(rows.first(), rows.drop(1))
    }
    fun students(preview: CsvPreview, firstColumn: Int, lastColumn: Int, externalColumn: Int = -1, hasHeader: Boolean = true): List<Student> {
        require(firstColumn in preview.headers.indices && lastColumn in preview.headers.indices) { "Bitte eine Spalte für Vornamen und eine Spalte für Nachnamen zuordnen. Eine gemeinsame Namensspalte wird nicht mehr unterstützt." }
        val columns = listOf(firstColumn, lastColumn) + if (externalColumn >= 0) listOf(externalColumn) else emptyList()
        require(columns.distinct().size == columns.size && columns.all { it in preview.headers.indices }) { "Vorname, Nachname und optionale ID müssen verschiedene Spalten verwenden." }
        val rows = if (hasHeader) preview.rows else listOf(preview.headers) + preview.rows
        require(rows.isNotEmpty()) { "Keine Datenzeilen vorhanden." }
        require(rows.size <= 1000) { "Höchstens 1000 Schüler pro Klasse." }
        val invalid = rows.mapIndexedNotNull { index, row ->
            if (row.size != preview.headers.size || row.getOrNull(firstColumn).isNullOrBlank() || row.getOrNull(lastColumn).isNullOrBlank()) index + if (hasHeader) 2 else 1 else null
        }
        require(invalid.isEmpty()) { "Vor- und Nachname müssen getrennt und in jeder Zeile ausgefüllt sein. Bitte CSV-Zeilen ${invalid.joinToString()} korrigieren. Es wurde nichts importiert." }
        return rows.map { Student(first = it[firstColumn].trim(), last = it[lastColumn].trim(), externalId = it.getOrNull(externalColumn).orEmpty().trim()) }
    }
}
