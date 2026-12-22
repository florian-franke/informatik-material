package de.franke.sitzplan

import android.app.Activity
import android.app.Instrumentation
import android.content.Intent
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import android.widget.TextView
import java.io.File

/** Runs only in debug builds on a clean test installation, without network or test services. */
class SmokeInstrumentation : Instrumentation() {
    override fun onCreate(arguments: Bundle?) { super.onCreate(arguments); start() }
    override fun onStart() {
        val result = Bundle(); val checks = mutableListOf<String>()
        try {
            val testFile = File(targetContext.cacheDir, "repository-test.vault")
            testFile.delete(); File(testFile.path + ".bak").delete()
            val repository = Repository(testFile)
            val password = "Nur-fuer-Test-2026".toCharArray()
            repository.create(password)
            repository.update { s -> val c = Course(name = "Persistenztest", start = "2026-08-01", end = "2027-07-31"); c.students.add(Student(full = "Testperson ÄÖÜ")); c.ensureLesson("2026-11-27"); c.addNote(c.students.first().id, c.lessons.first().id, "+"); s.courses.add(c); s.activeCourseId = c.id }
            repository.lock(); repository.unlock(password)
            check(repository.state!!.courses.first().notes.size == 1); checks.add("Android-8-PBKDF2/AES-GCM und AtomicFile-Neustart")
            val old = Codec.encode(repository.state!!)
            try { repository.update { it.courses.first().notes.first().lessonId = "ungueltig" }; error("Invalid transaction was accepted") } catch (_: IllegalArgumentException) {}
            check(old == Codec.encode(repository.state!!)); checks.add("Fehlgeschlagene Änderung erhält bisherigen Datenstand")
            repository.update(true) { it.courses.first().addNote(it.courses.first().students.first().id, it.courses.first().lessons.first().id, "o") }
            check(repository.canUndo()); repository.undo(); check(repository.state!!.courses.first().notes.size == 1); checks.add("Atomare Rückgängig-Funktion")
            val exported = Crypto.export(repository.state!!, password); val imported = Crypto.open(exported, password)
            try { repository.restore(imported.second) } finally { imported.first.close() }
            repository.changePassword("Neues-Testpasswort".toCharArray()); repository.lock(); repository.unlock("Neues-Testpasswort".toCharArray())
            check(repository.state!!.courses.first().students.first().name() == "Testperson ÄÖÜ"); checks.add("Export, Wiederherstellung und Passwortwechsel auf Android")
            repository.reset(); password.fill('\u0000')

            val actual = File(targetContext.noBackupFilesDir, "unterricht.vault")
            check(!actual.exists() && !File(actual.path + ".bak").exists()) { "UI test requires a fresh installation; existing user data was not changed." }
            val activity = startActivitySync(Intent(targetContext, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            fun views(root: View): List<View> = listOf(root) + if (root is ViewGroup) (0 until root.childCount).flatMap { views(root.getChildAt(it)) } else emptyList()
            fun invoke(name: String, vararg values: Any?) {
                var error: Throwable? = null
                runOnMainSync { try { val method = activity.javaClass.declaredMethods.first { it.name == name && it.parameterCount == values.size }; method.isAccessible = true; method.invoke(activity, *values) } catch (e: Throwable) { error = e } }
                error?.let { throw it }; waitForIdleSync()
            }
            fun click(text: String) { runOnMainSync { views(activity.window.decorView).filterIsInstance<TextView>().first { it.text.toString() == text }.performClick() }; waitForIdleSync() }
            runOnMainSync {
                val inputs = views(activity.window.decorView).filterIsInstance<EditText>(); check(inputs.size == 1)
                inputs.forEach { it.setText("UI-Testpasswort-2026") }
            }
            click("Geschützten Datenbestand anlegen")
            val deadline = System.currentTimeMillis() + 60_000
            var unlocked = false
            while (!unlocked && System.currentTimeMillis() < deadline) {
                Thread.sleep(100); runOnMainSync { unlocked = views(activity.window.decorView).filterIsInstance<TextView>().any { it.text.toString() == "Ein Platz für jeden Schüler." } }
            }
            check(unlocked) { "Unlock UI did not complete" }; checks.add("Passwortmaske und vollständiges Öffnen")
            val repoField = activity.javaClass.getDeclaredField("repo").apply { isAccessible = true }; val appRepo = repoField.get(activity) as Repository
            runOnMainSync {
                appRepo.update { s -> val c = Course(name = "UI-Testklasse", year = "2026/27", start = "2026-08-01", end = "2027-07-31"); c.ensureLesson("2026-11-27"); repeat(30) { i -> val st = Student(first = "Testname", last = "%02d".format(i + 1)); c.students.add(st); c.seats.add(Seat(x = i % 6, y = i / 6, studentId = st.id)) }; s.courses.add(c); s.activeCourseId = c.id }
            }
            invoke("resetDate"); invoke("render", true)
            val studentId = appRepo.state!!.courses.first().students.first().id
            invoke("studentActions", studentId, null, false)
            // Direct actions are evaluated through the dialog's actual symbol buttons.
            fun clickDialogSymbol(symbol: String) {
                runOnMainSync {
                    val dialogsField = activity.javaClass.getDeclaredField("dialogs").apply { isAccessible = true }
                    @Suppress("UNCHECKED_CAST") val activeDialogs = dialogsField.get(activity) as Set<android.app.Dialog>
                    val button = activeDialogs.flatMap { d -> views(d.window!!.decorView) }.filterIsInstance<TextView>().first { it.text.toString() == symbol }
                    button.performClick()
                }; waitForIdleSync()
            }
            clickDialogSymbol("+"); check(appRepo.state!!.courses.first().notes.size == 1)
            invoke("studentActions", studentId, null, false); clickDialogSymbol("+")
            invoke("studentActions", studentId, null, false); clickDialogSymbol("+")
            check(suggestion(appRepo.state!!.courses.first(), studentId, appRepo.state!!.settings) == listOf(1)); checks.add("30er-Sitzplan und echte Symbolaktionen einschließlich Vorschlag")
            clickDialogSymbol("z?"); check(appRepo.state!!.courses.first().grades.first().value == 1)
            runOnMainSync { appRepo.update { it.courses.first().startRound(studentId) } }; invoke("render", false)
            check(appRepo.state!!.courses.first().studentGrades(studentId).size == 1); checks.add("Vorschlag annehmen und weiterer Durchgang")
            runOnMainSync {
                appRepo.update { s -> val c = s.courses.first(); val lesson = c.lessons.first().id
                    c.addNote(studentId, lesson, "+"); c.addNote(studentId, lesson, "o")
                    val other = c.students[1].id
                    repeat(2) { repeat(3) { c.addNote(other, lesson, "o") }; c.addGrade(other, lesson, 3); c.startRound(other) }
                    listOf("+", "o", "+").forEach { c.addNote(c.students[2].id, lesson, it) }
                }
            }
            invoke("render", true)
            fun screenshot(name: String) {
                runOnMainSync {
                    val view = activity.window.decorView
                    val bitmap = android.graphics.Bitmap.createBitmap(view.width, view.height, android.graphics.Bitmap.Config.ARGB_8888)
                    view.draw(android.graphics.Canvas(bitmap))
                    val directory = targetContext.getExternalFilesDir("test-previews")!!; directory.mkdirs()
                    File(directory, "$name.png").outputStream().use { bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it) }; bitmap.recycle()
                }
            }
            screenshot("sitzplan")
            runOnMainSync { activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table") }
            invoke("render", false); screenshot("klassenliste"); checks.add("Sitzplan und Klassenliste mit 30 Schülern gerendert")
            invoke("lock"); check(appRepo.state == null); checks.add("Sperren entfernt den geöffneten Datenbestand")
            runOnMainSync { activity.finish() }; appRepo.reset()
            result.putString("stream", "OK: ${checks.size} Android smoke checks\n" + checks.joinToString("\n")); finish(Activity.RESULT_OK, result)
        } catch (e: Throwable) { result.putString("stream", "FAILED after ${checks.size} checks: ${e.javaClass.simpleName}: ${e.message}\n" + e.stackTraceToString()); finish(Activity.RESULT_CANCELED, result) }
    }
}
