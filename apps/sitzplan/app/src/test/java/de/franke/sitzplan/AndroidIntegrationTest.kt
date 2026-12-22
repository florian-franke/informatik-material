package de.franke.sitzplan

import android.content.Intent
import android.graphics.Canvas
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.Shadows.shadowOf
import java.io.File

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [26], qualifiers = "w1280dp-h800dp-land-mdpi")
class AndroidIntegrationTest {
    private val password get() = "Integrations-Test-2026".toCharArray()
    private fun file(name: String): File = File(RuntimeEnvironment.getApplication().cacheDir, name).also { it.delete(); File(it.path + ".bak").delete() }
    private fun populated(): AppState {
        val c = Course(name = "7a Integration", year = "2026/27", start = "2026-08-01", end = "2027-07-31")
        c.ensureLesson("2026-09-07")
        repeat(30) { i -> val st = Student(first = "Testperson", last = "Nachname$i"); c.students.add(st); c.seats.add(Seat(x = i % 6, y = i / 6, studentId = st.id)) }
        return AppState(courses = mutableListOf(c), activeCourseId = c.id)
    }
    @Test fun atomicRepositoryPersistsRejectsInvalidUpdateAndRestoresUnderCurrentPassword() {
        val repo = Repository(file("integration.vault")); repo.create(password); repo.restore(populated()); val id = repo.state!!.courses.first().students.first().id
        repo.update(true) { it.courses.first().apply { addNote(id, lessons.first().id, "+") } }; assertTrue(repo.canUndo()); repo.undo(); assertEquals(0, repo.state!!.courses.first().notes.size)
        val before = Codec.encode(repo.state!!)
        assertThrows(IllegalArgumentException::class.java) { repo.update { it.courses.first().seats[1].studentId = id } }
        assertEquals(before, Codec.encode(repo.state!!)); repo.lock(); assertNull(repo.state); repo.unlock(password); assertEquals(30, repo.state!!.courses.first().students.size)
        val imported = Crypto.open(Crypto.export(repo.state!!, "Anderes-Sicherungspasswort".toCharArray()), "Anderes-Sicherungspasswort".toCharArray())
        try { repo.restore(imported.second) } finally { imported.first.close() }
        repo.changePassword("Neues-App-Passwort".toCharArray()); repo.lock(); repo.unlock("Neues-App-Passwort".toCharArray()); assertEquals(30, repo.state!!.courses.first().students.size); repo.reset()
    }
    @Test fun initialActivityShowsOnlyPasswordAndOpenedThirtySeatPlanRendersAndLocks() {
        val context = RuntimeEnvironment.getApplication(); File(context.noBackupFilesDir, "unterricht.vault").delete(); File(context.noBackupFilesDir, "unterricht.vault.bak").delete()
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup(); val activity = controller.get()
        fun views(view: View): List<View> = listOf(view) + if (view is ViewGroup) (0 until view.childCount).flatMap { views(view.getChildAt(it)) } else emptyList()
        val initial = views(activity.window.decorView).filterIsInstance<TextView>().joinToString(" ") { it.text }
        assertTrue(initial.contains("Passwort")); assertFalse(initial.contains("Testperson"))
        val repo = activity.javaClass.getDeclaredField("repo").run { isAccessible = true; get(activity) as Repository }; repo.create(password); repo.restore(populated())
        fun invoke(name: String, vararg args: Any?) { activity.javaClass.declaredMethods.first { it.name == name && it.parameterCount == args.size }.apply { isAccessible = true }.invoke(activity, *args); shadowOf(android.os.Looper.getMainLooper()).idle() }
        invoke("resetDate"); invoke("render", true)
        val plan = views(activity.window.decorView).filterIsInstance<SeatPlanView>().single(); plan.layout(0, 0, 1250, 560); plan.fit(); plan.draw(Canvas())
        assertEquals(30, plan.course!!.seats.size)
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); invoke("render", false)
        assertTrue(views(activity.window.decorView).filterIsInstance<TextView>().any { it.text.toString().contains("Testperson") })
        invoke("lock"); assertNull(repo.state)
        val locked = views(activity.window.decorView).filterIsInstance<TextView>().joinToString(" ") { it.text }; assertFalse(locked.contains("Testperson"))
        controller.pause().stop().destroy(); repo.reset()
    }
    @Test fun seatTapOpensActionWhilePanDoesNotAndDoesNotAlterCoordinates() {
        val context = RuntimeEnvironment.getApplication(); val view = SeatPlanView(context); val c = populated().courses.first(); view.refresh(c, Settings()); view.layout(0, 0, 1200, 600); view.fit()
        var taps = 0; view.onSeat = { taps++ }
        // Fitted plan: width 1008, height 560; top-left seat centre is inside the padded fitted bounds.
        val y = 70f; val x = 175f
        fun touch(action: Int, tx: Float, ty: Float) { val event = MotionEvent.obtain(0, 10, action, tx, ty, 0); view.onTouchEvent(event); event.recycle() }
        touch(MotionEvent.ACTION_DOWN, x, y); touch(MotionEvent.ACTION_UP, x, y); assertEquals(1, taps)
        val coordinates = c.seats.map { it.x to it.y }
        touch(MotionEvent.ACTION_DOWN, x, y); touch(MotionEvent.ACTION_MOVE, x + 100, y + 20); touch(MotionEvent.ACTION_UP, x + 100, y + 20)
        assertEquals(1, taps); assertEquals(coordinates, c.seats.map { it.x to it.y })
    }
    @Test fun realSymbolButtonsProposeGradeAndNextRoundKeepsFirstGrade() {
        val context = RuntimeEnvironment.getApplication(); File(context.noBackupFilesDir, "unterricht.vault").delete()
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup(); val activity = controller.get()
        val repo = activity.javaClass.getDeclaredField("repo").run { isAccessible = true; get(activity) as Repository }; repo.create(password); repo.restore(populated())
        val id = repo.state!!.courses.first().students.first().id
        fun views(view: View): List<View> = listOf(view) + if (view is ViewGroup) (0 until view.childCount).flatMap { views(view.getChildAt(it)) } else emptyList()
        fun invoke(name: String, vararg args: Any?) { activity.javaClass.declaredMethods.first { it.name == name && it.parameterCount == args.size }.apply { isAccessible = true }.invoke(activity, *args); shadowOf(android.os.Looper.getMainLooper()).idle() }
        fun click(label: String) { val dialog = org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog(); views(dialog.window!!.decorView).filterIsInstance<TextView>().first { it.text.toString() == label }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle() }
        invoke("resetDate"); invoke("render", true)
        repeat(3) { invoke("studentActions", id, null, false); click("+") }
        assertEquals(3, repo.state!!.courses.first().notes.size); click("z?"); assertEquals(1, repo.state!!.courses.first().grades.first().value)
        invoke("studentActions", id, null, false); click("Weiterer Durchgang"); click("o")
        assertEquals(1, repo.state!!.courses.first().studentGrades(id).size); assertEquals(1, repo.state!!.courses.first().roundNotes(repo.state!!.courses.first().openRound(id)!!.id).size)
        controller.pause().stop().destroy(); repo.reset()
    }
    @Test fun manifestAllowsBothOrientationsAndSleepResumeRetainsSessionUntilDestroy() {
        val context = RuntimeEnvironment.getApplication(); val info = context.packageManager.getPackageInfo(context.packageName, android.content.pm.PackageManager.GET_PERMISSIONS)
        assertFalse(info.requestedPermissions.orEmpty().contains("android.permission.INTERNET")); assertEquals(0, context.applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_ALLOW_BACKUP)
        File(context.noBackupFilesDir, "unterricht.vault").delete(); val controller = Robolectric.buildActivity(MainActivity::class.java).setup(); val activity = controller.get()
        val repo = activity.javaClass.getDeclaredField("repo").run { isAccessible = true; get(activity) as Repository }; repo.create(password); repo.restore(populated())
        val activityInfo = context.packageManager.getActivityInfo(android.content.ComponentName(context, MainActivity::class.java), 0); assertEquals(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_FULL_USER, activityInfo.screenOrientation)
        call(activity, "resetDate"); call(activity, "render", true)
        context.sendBroadcast(Intent(Intent.ACTION_SCREEN_OFF)); controller.pause().stop(); shadowOf(android.os.Looper.getMainLooper()).idleFor(java.time.Duration.ofMinutes(90)); assertNotNull(repo.state)
        controller.start().resume().visible(); assertNotNull(repo.state); assertFalse(allViews(activity.window.decorView).any { it is PasswordField })
        controller.pause().stop().destroy(); assertNull(repo.state)
        val next = Robolectric.buildActivity(MainActivity::class.java).setup(); val fresh = next.get(); val freshRepo = fresh.javaClass.getDeclaredField("repo").run { isAccessible = true; get(fresh) as Repository }
        assertNull(freshRepo.state); assertEquals(1, allViews(fresh.window.decorView).filterIsInstance<PasswordField>().size); next.pause().stop().destroy(); repo.reset()
    }
    private fun allViews(view: View): List<View> = listOf(view) + if (view is ViewGroup) (0 until view.childCount).flatMap { allViews(view.getChildAt(it)) } else emptyList()
    private fun call(activity: MainActivity, name: String, vararg args: Any?) {
        activity.javaClass.declaredMethods.first { it.name == name && it.parameterCount == args.size }.apply { isAccessible = true }.invoke(activity, *args)
        shadowOf(android.os.Looper.getMainLooper()).idle()
    }
    private fun dialogViews(): List<View> = allViews(org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog().window!!.decorView)
    private fun clickDialog(label: String) { dialogViews().filterIsInstance<TextView>().first { it.text.toString() == label }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle() }
    private fun clickMain(activity: MainActivity, label: String) { allViews(activity.window.decorView).filterIsInstance<TextView>().first { it.text.toString() == label }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle() }
    private fun setDialogDate(value: String): android.app.AlertDialog {
        val parent = org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog()
        allViews(parent.window!!.decorView).filterIsInstance<android.widget.Button>().first { it.text.toString().startsWith("Datum:") }.performClick()
        val picker = org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog() as android.app.DatePickerDialog; val date = java.time.LocalDate.parse(value)
        picker.datePicker.updateDate(date.year, date.monthValue - 1, date.dayOfMonth); picker.getButton(android.app.AlertDialog.BUTTON_POSITIVE).performClick(); shadowOf(android.os.Looper.getMainLooper()).idle(); return parent
    }
    private fun clickIn(dialog: android.app.AlertDialog, label: String) { allViews(dialog.window!!.decorView).filterIsInstance<TextView>().first { it.text.toString() == label }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle() }
    private fun withActivity(block: (MainActivity, Repository) -> Unit) {
        val context = RuntimeEnvironment.getApplication(); File(context.noBackupFilesDir, "unterricht.vault").delete(); File(context.noBackupFilesDir, "unterricht.vault.bak").delete()
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup(); val activity = controller.get()
        val repo = activity.javaClass.getDeclaredField("repo").run { isAccessible = true; get(activity) as Repository }; repo.create(password); repo.restore(populated())
        try { call(activity, "resetDate"); call(activity, "render", true); block(activity, repo) } finally { controller.pause().stop().destroy(); repo.reset() }
    }
    @Test fun actualCanvasDrawsOnlyFirstNameOrNicknameAndNeverSurname() {
        val c = populated().courses.single(); c.students.first().apply { first = "Anna"; last = "GeheimerFamilienname" }
        val view = SeatPlanView(RuntimeEnvironment.getApplication()); view.layout(0, 0, 1200, 600)
        fun labels(): List<String> { view.refresh(c, Settings(), true); val canvas = Canvas(); view.draw(canvas); val shadow = shadowOf(canvas); return (0 until shadow.textHistoryCount).map { shadow.getDrawnTextEvent(it).text } }
        assertTrue(labels().take(12).toString(), labels().contains("Anna")); assertFalse(labels().any { it.contains("Geheimer") })
        c.students.first().nickname = "Anni"; assertTrue(labels().contains("Anni")); assertFalse(labels().contains("Anna"))
        c.students.first().nickname = ""; assertTrue(labels().contains("Anna"))
    }
    @Test fun courseFieldsHavePersistentLabelsWhenFilledForCreationAndEditing() = withActivity { activity, repo ->
        val expected = listOf("Klassenbezeichnung", "Fach (optional)", "Schuljahr", "Beginn des Schuljahres (JJJJ-MM-TT)", "Ende des Schuljahres (JJJJ-MM-TT)")
        listOf<String?>(null, repo.state!!.courses.single().id).forEach { id ->
            call(activity, "courseDialog", id)
            val inputs = dialogViews().filterIsInstance<android.widget.EditText>(); assertEquals(5, inputs.size)
            inputs.forEachIndexed { index, input -> input.setText(if (index >= 3) "2026-11-30" else "Ausgefüllt")
                assertTrue(dialogViews().filterIsInstance<TextView>().any { it !is android.widget.EditText && it.text.toString() == expected[index] && it.labelFor == input.id })
            }
            org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog().dismiss()
        }
    }
    @Test fun duplicateNameInitialsAppearOnCanvasAndDropdownWithoutFullSurnameOrNumber() = withActivity { activity, repo ->
        repo.update { it.courses.single().apply { students[0].apply { first = "Max"; last = "Neumann" }; students[1].apply { first = "Max"; last = "Müller" } } }
        val c = repo.state!!.courses.single(); val view = SeatPlanView(RuntimeEnvironment.getApplication()); view.layout(0, 0, 1200, 600); view.refresh(c, Settings(), true); val canvas = Canvas(); view.draw(canvas); val drawn = shadowOf(canvas)
        val labels = (0 until drawn.textHistoryCount).map { drawn.getDrawnTextEvent(it).text }; assertTrue(labels.contains("Max N")); assertTrue(labels.contains("Max M")); assertFalse(labels.any { it.contains("Neumann") || it.contains("Müller") || it.contains("Nr.") })
        call(activity, "seatDialog", c.seats.first().id); val picker = dialogViews().filterIsInstance<android.widget.Spinner>().single(); val choices = (0 until picker.adapter.count).map { picker.adapter.getItem(it).toString() }
        assertTrue(choices.contains("Max N")); assertTrue(choices.contains("Max M")); assertFalse(choices.any { it.contains("Neumann") || it.contains("Müller") || it.contains("Nr.") })
    }
    @Test fun seatCardsOmitTapHintsWhileKeepingNotesAndGradeCodes() {
        val c = populated().courses.single(); val id = c.students.first().id; val lesson = c.lessons.first().id
        repeat(2) { c.addNote(id, lesson, "+") }; c.addGrade(id, lesson, 2); c.startRound(id); c.addNote(id, lesson, "o")
        val view = SeatPlanView(RuntimeEnvironment.getApplication()); view.layout(0, 0, 1200, 600)
        listOf(false, true).forEach { editing -> view.editing = editing; view.refresh(c, Settings(), true); val canvas = Canvas(); view.draw(canvas); val drawn = shadowOf(canvas); val labels = (0 until drawn.textHistoryCount).map { drawn.getDrawnTextEvent(it).text }
            assertFalse(labels.any { it.contains("Antippen") }); assertTrue(labels.any { it.startsWith("y ") }); assertTrue(labels.contains("o"))
        }
    }
    @Test fun nicknameEditorAndCsvReimportPreserveIdentityNicknameAndGrade() = withActivity { activity, repo ->
        val id = repo.state!!.courses.first().students.first().id
        repo.update { it.courses.first().apply { student(id).first = "Anna"; student(id).last = "Müller"; repeat(2) { addNote(id, lessons.first().id, "+") }; addGrade(id, lessons.first().id, 2) } }
        call(activity, "studentActions", id, null, false)
        assertFalse(dialogViews().filterIsInstance<TextView>().any { it.text.toString().contains("Müller") })
        clickDialog("Spitznamen bearbeiten"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Anni"); clickDialog("Spitznamen speichern")
        assertEquals("Anni", repo.state!!.courses.first().student(id).seatName())
        call(activity, "csvMapping", "Nachname;Vorname\nMüller;Anna".toByteArray()); clickDialog("Spalten zuordnen"); clickDialog("Namen prüfen")
        val chooser = dialogViews().filterIsInstance<android.widget.Spinner>().single()
        val position = (0 until chooser.adapter.count).first { chooser.adapter.getItem(it).toString().startsWith("Zuordnen: Anna Müller") }; chooser.setSelection(position); clickDialog("Auswahl verbindlich übernehmen")
        val c = repo.state!!.courses.single(); assertEquals(30, c.students.size); assertEquals("Anni", c.student(id).seatName()); assertEquals("Anna Müller", c.student(id).name()); assertEquals(1, c.studentGrades(id).size); assertEquals(id, c.seats.first().studentId)
        repo.lock(); repo.unlock(password); assertEquals("Anni", repo.state!!.courses.first().student(id).seatName())
    }
    @Test fun incompleteTwoColumnCsvDoesNotPartiallyImport() = withActivity { activity, repo ->
        val before = Codec.encode(repo.state!!)
        call(activity, "csvMapping", "Nachname;Vorname\nMüller;Anna\nBeispiel;".toByteArray()); clickDialog("Spalten zuordnen"); clickDialog("Namen prüfen")
        assertTrue(dialogViews().filterIsInstance<TextView>().any { it.text.toString().contains("nichts importiert") }); assertEquals(before, Codec.encode(repo.state!!))
    }
    @Test fun gradeCellTogglesCommunicationColourIndependentlyForTwoGradesOnSameDay() = withActivity { activity, repo ->
        val id = repo.state!!.courses.first().students.first().id
        repo.update { it.courses.first().apply { repeat(2) { addNote(id, lessons.first().id, "+") }; addGrade(id, lessons.first().id, 2); startRound(id); repeat(2) { addNote(id, lessons.first().id, "o") }; addGrade(id, lessons.first().id, 3) } }
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); call(activity, "render", false)
        fun badge(value: Int): TextView = allViews(activity.window.decorView).filterIsInstance<TextView>().first { it.text.toString().startsWith("Note $value\n") }
        fun colour(value: Int): Int = (badge(value).background as android.graphics.drawable.GradientDrawable).color!!.defaultColor
        assertEquals(android.graphics.Color.rgb(255, 227, 153), colour(2)); badge(2).performClick(); shadowOf(android.os.Looper.getMainLooper()).idle()
        assertEquals(android.graphics.Color.rgb(192, 228, 204), colour(2)); assertEquals(android.graphics.Color.rgb(255, 227, 153), colour(3))
        assertTrue(repo.state!!.courses.first().grades.first().communicated()); assertFalse(repo.state!!.courses.first().grades.first().transferred()); assertFalse(repo.state!!.courses.first().grades.last().communicated())
        repo.lock(); repo.unlock(password); assertTrue(repo.state!!.courses.first().grades.first().communicated())
        call(activity, "render", false); badge(2).performClick(); assertFalse(repo.state!!.courses.first().grades.first().communicated())
    }
    @Test fun computerRoomSettingAndDropdownAllowExactlyTwoSeatsPerStudent() = withActivity { activity, repo ->
        val id = repo.state!!.courses.first().students.first().id
        repo.update { s -> s.courses.first().apply { student(id).first = "Anna"; seats.add(Seat(x = 0, y = 5)); seats.add(Seat(x = 1, y = 5)) }; s.courses.add(Course(name = "Andere Klasse", start = "2026-08-01", end = "2027-07-31")) }
        call(activity, "settingsDialog"); val globalDialog = org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog(); clickDialog("Sitzplan-Einstellungen (aktuelle Klasse)")
        dialogViews().filterIsInstance<android.widget.CheckBox>().single { it.text.toString() == "Computerraum: zwei Sitzplätze pro Schüler" }.isChecked = true
        clickDialog("Sitzplan-Einstellungen speichern"); globalDialog.dismiss()
        assertTrue(repo.state!!.courses.first().dualSeats); assertFalse(repo.state!!.courses.last().dualSeats)
        activity.javaClass.getDeclaredField("editing").apply { isAccessible = true }.set(activity, true); call(activity, "render", true)
        val second = repo.state!!.courses.first().seats[30].id; val third = repo.state!!.courses.first().seats[31].id
        call(activity, "seatDialog", second); val picker = dialogViews().filterIsInstance<android.widget.Spinner>().single()
        picker.setSelection((0 until picker.adapter.count).first { picker.adapter.getItem(it).toString().startsWith("Anna · 1/2") }); clickDialog("Zuordnen")
        assertEquals(2, repo.state!!.courses.first().assignedSeatCount(id)); assertEquals(id, repo.state!!.courses.first().seats[0].studentId)
        val rail = allViews(activity.window.decorView).filterIsInstance<android.widget.Button>().single { it.text.toString().startsWith("Anna · 2/2") }; assertFalse(rail.isEnabled); assertFalse(rail.performLongClick())
        call(activity, "seatDialog", third); val blocked = dialogViews().filterIsInstance<android.widget.Spinner>().single(); assertFalse((0 until blocked.adapter.count).any { blocked.adapter.getItem(it).toString().startsWith("Anna") })
    }
    @Test fun dragDropAssignmentCallbackEnforcesCapacityAndPersistsBothPositions() = withActivity { activity, repo ->
        val id = repo.state!!.courses.first().students.first().id
        repo.update { it.courses.first().apply { setDualSeatMode(true); seats.add(Seat(x = 0, y = 5)); seats.add(Seat(x = 1, y = 5)) } }; activity.javaClass.getDeclaredField("editing").apply { isAccessible = true }.set(activity, true); call(activity, "render", true)
        val plan = allViews(activity.window.decorView).filterIsInstance<SeatPlanView>().single(); val second = repo.state!!.courses.first().seats[30].id; val third = repo.state!!.courses.first().seats[31].id
        plan.onAssign(second, id); assertEquals(2, repo.state!!.courses.first().assignedSeatCount(id)); plan.onAssign(third, id)
        assertEquals(2, repo.state!!.courses.first().assignedSeatCount(id)); assertNull(repo.state!!.courses.first().seats[31].studentId)
        repo.update { it.courses.first().assignSeat(it.courses.first().seats[0].id, null) }; call(activity, "render", false); plan.onAssign(third, id); assertEquals(2, repo.state!!.courses.first().assignedSeatCount(id))
        repo.lock(); repo.unlock(password); assertTrue(repo.state!!.courses.first().dualSeats); assertEquals(setOf(second, third), repo.state!!.courses.first().seats.filter { it.studentId == id }.map { it.id }.toSet())
    }
    @Test fun bothSeatsUseTheSameObservationsAndGradeAndRefreshBothDisplays() = withActivity { activity, repo ->
        val id = repo.state!!.courses.first().students.first().id
        repo.update { it.courses.first().apply { setDualSeatMode(true); seats.add(Seat(x = 0, y = 5)); assignSeat(seats.last().id, id) } }; call(activity, "render", true)
        val c = repo.state!!.courses.first(); val original = c.seats[0].id; val second = c.seats.last().id
        val plan = allViews(activity.window.decorView).filterIsInstance<SeatPlanView>().single()
        plan.onSeat(original); clickDialog("+"); plan.onSeat(second); clickDialog("o"); plan.onSeat(second); clickDialog("Andere Note eingeben"); clickDialog("y")
        val saved = repo.state!!.courses.first(); assertEquals(30, saved.students.size); assertEquals(2, saved.notes.size); assertEquals(1, saved.studentRounds(id).size); assertEquals(1, saved.studentGrades(id).size); assertEquals(2, saved.studentGrades(id).single().value)
        plan.layout(0, 0, 1200, 600); plan.fit(); val canvas = Canvas(); plan.draw(canvas); val drawn = shadowOf(canvas); val labels = (0 until drawn.textHistoryCount).map { drawn.getDrawnTextEvent(it).text }
        assertEquals(2, labels.count { it.startsWith("y ") })
    }
    @Test fun singleCharacterPasswordWorksThroughSetupChangeAndLoginScreens() {
        val context = RuntimeEnvironment.getApplication(); File(context.noBackupFilesDir, "unterricht.vault").delete(); File(context.noBackupFilesDir, "unterricht.vault.bak").delete()
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup(); val activity = controller.get()
        val repo = activity.javaClass.getDeclaredField("repo").run { isAccessible = true; get(activity) as Repository }
        fun clickMain(label: String) { allViews(activity.window.decorView).filterIsInstance<TextView>().first { it.text.toString() == label }.performClick() }
        fun awaitReady() {
            val deadline = System.currentTimeMillis() + 60_000
            while (System.currentTimeMillis() < deadline) {
                shadowOf(android.os.Looper.getMainLooper()).idle()
                if (repo.state != null && allViews(activity.window.decorView).filterIsInstance<TextView>().any { it.text.toString() == "Ein Platz für jeden Schüler." }) return
                Thread.sleep(10)
            }
            fail("Password operation did not complete")
        }
        try {
            val initialPassword = allViews(activity.window.decorView).filterIsInstance<PasswordField>().single()
            initialPassword.input.setText("7"); assertEquals("•", initialPassword.input.transformationMethod.getTransformation(initialPassword.input.text, initialPassword.input).toString()); initialPassword.visibilityButton.performClick(); assertNull(initialPassword.input.transformationMethod); initialPassword.visibilityButton.performClick()
            clickMain("Geschützten Datenbestand anlegen"); awaitReady()
            call(activity, "settingsDialog"); clickDialog("App-Passwort ändern"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("q"); clickDialog("Fortfahren")
            val deadline = System.currentTimeMillis() + 60_000; val busyField = activity.javaClass.getDeclaredField("busy").apply { isAccessible = true }
            while (busyField.getBoolean(activity) && System.currentTimeMillis() < deadline) { Thread.sleep(10); shadowOf(android.os.Looper.getMainLooper()).idle() }
            assertFalse(busyField.getBoolean(activity)); call(activity, "lock")
            val loginPassword = allViews(activity.window.decorView).filterIsInstance<PasswordField>().single()
            loginPassword.input.setText("q"); assertEquals("•", loginPassword.input.transformationMethod.getTransformation(loginPassword.input.text, loginPassword.input).toString())
            clickMain("Entsperren"); awaitReady(); assertNotNull(repo.state)
        } finally { controller.pause().stop().destroy(); repo.reset() }
    }
    @Test fun emptySetupPasswordIsRejectedWithoutCreatingData() {
        val context = RuntimeEnvironment.getApplication(); File(context.noBackupFilesDir, "unterricht.vault").delete(); File(context.noBackupFilesDir, "unterricht.vault.bak").delete()
        val controller = Robolectric.buildActivity(MainActivity::class.java).setup(); val activity = controller.get()
        val repo = activity.javaClass.getDeclaredField("repo").run { isAccessible = true; get(activity) as Repository }
        try {
            fun submit() { allViews(activity.window.decorView).filterIsInstance<TextView>().first { it.text.toString() == "Geschützten Datenbestand anlegen" }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle() }
            assertEquals(1, allViews(activity.window.decorView).filterIsInstance<android.widget.EditText>().size)
            submit(); assertFalse(repo.exists()); assertTrue(dialogViews().filterIsInstance<TextView>().any { it.text.toString().contains("Bitte ein Passwort") }); assertNull(repo.state)
        } finally { controller.pause().stop().destroy(); repo.reset() }
    }
    @Test fun backupPasswordIsEnteredOnceAndRetainsItsOwnLengthRule() = withActivity { activity, _ ->
        call(activity, "backupMenu"); clickDialog("Vollständige Sicherung exportieren")
        dialogViews().filterIsInstance<android.widget.EditText>().single().setText("x"); clickDialog("Fortfahren")
        assertTrue(dialogViews().filterIsInstance<TextView>().any { it.text.toString().contains("mindestens acht Zeichen") })
        var received: String? = null
        val receive: (CharArray) -> Unit = { chars -> received = String(chars); chars.fill('\u0000') }
        call(activity, "passwordDialog", "Passwort dieser Sicherung", 1, receive)
        dialogViews().filterIsInstance<android.widget.EditText>().single().setText("a"); clickDialog("Fortfahren"); assertEquals("a", received)
    }
    @Test fun observationCommentCanBeCreatedFromSeatAndEditedAfterGradeWithoutLosingFlags() = withActivity { activity, repo ->
        val c = repo.state!!.courses.single(); val student = c.students.first().id; val lesson = c.lessons.first().id
        call(activity, "studentActions", student, null, false); clickDialog("Notiz mit Anmerkung")
        assertFalse(dialogViews().filterIsInstance<TextView>().any { it.text.toString().contains("Nachname0") })
        dialogViews().filterIsInstance<android.widget.Spinner>().single().setSelection(2)
        dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Fachbegriff verwechselt.\nBeispiel gemeinsam üben."); clickDialog("Notiz speichern")
        val noteId = repo.state!!.courses.single().notes.single().id; assertEquals("−", repo.state!!.courses.single().notes.single().symbol); assertEquals("Fachbegriff verwechselt.\nBeispiel gemeinsam üben.", repo.state!!.courses.single().notes.single().comment)
        repo.update { it.courses.single().apply { addNote(student, lesson, "o"); addGrade(student, lesson, 5).apply { toggleCommunicated(); transferredVersion = version; transferredAt = now() } } }
        call(activity, "history", student, false, null)
        val observationButton = dialogViews().filterIsInstance<TextView>().single { it.text.toString().contains("−  · korrigieren") }; observationButton.performClick()
        dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Grundbegriff beim nächsten Gespräch prüfen."); clickDialog("Anmerkung und Datum speichern")
        assertTrue(dialogViews().filterIsInstance<TextView>().any { it.text.toString().contains("Grundbegriff beim nächsten Gespräch prüfen.") })
        val saved = repo.state!!.courses.single(); assertEquals(2, saved.notes.size); assertEquals("Grundbegriff beim nächsten Gespräch prüfen.", saved.notes.first { it.id == noteId }.comment); assertTrue(saved.grades.single().communicated()); assertTrue(saved.grades.single().transferred()); assertEquals(5, saved.grades.single().value); assertFalse(saved.rounds.single().review)
        repo.lock(); repo.unlock(password); assertEquals("Grundbegriff beim nächsten Gespräch prüfen.", repo.state!!.courses.single().notes.first { it.id == noteId }.comment)
    }
    @Test fun tableCommentCanBeEditedClearedAndUndoneWhileQuickSymbolsRemainUnchanged() = withActivity { activity, repo ->
        val c = repo.state!!.courses.single(); val student = c.students.first().id; val lesson = c.lessons.first().id
        call(activity, "tableCell", student, lesson); clickDialog("Notiz mit Anmerkung"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Ansatz vorhanden"); clickDialog("Notiz speichern")
        assertEquals(1, repo.state!!.courses.single().notes.size); clickDialog("Notiz 1: + · Anmerkung bearbeiten"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText(""); clickDialog("Anmerkung und Datum speichern")
        assertEquals("", repo.state!!.courses.single().notes.single().comment); repo.undo(); assertEquals("Ansatz vorhanden", repo.state!!.courses.single().notes.single().comment)
        call(activity, "studentActions", student, null, false); clickDialog("o"); assertEquals(2, repo.state!!.courses.single().notes.size); assertEquals("", repo.state!!.courses.single().notes.last().comment)
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); call(activity, "render", false)
        assertTrue(allViews(activity.window.decorView).filterIsInstance<TextView>().any { it.text.toString() == "+✎ o" })
    }
    @Test fun allPasswordDialogsStartHiddenAndEyeKeepsSingleInputAndSubmittedValue() = withActivity { activity, _ ->
        listOf("Neues App-Passwort", "Sicherungspasswort festlegen", "Passwort dieser Sicherung").forEach { title ->
            var received: String? = null; val receive: (CharArray) -> Unit = { chars -> received = String(chars); chars.fill('\u0000') }
            call(activity, "passwordDialog", title, 1, receive)
            val field = dialogViews().filterIsInstance<PasswordField>().single(); assertEquals(1, dialogViews().filterIsInstance<android.widget.EditText>().size)
            field.input.setText("Kurz"); assertEquals("••••", field.input.transformationMethod.getTransformation(field.input.text, field.input).toString())
            field.visibilityButton.performClick(); assertNull(field.input.transformationMethod); clickDialog("Fortfahren"); assertEquals("Kurz", received); assertTrue(field.input.text.isEmpty()); assertNotNull(field.input.transformationMethod)
        }
    }
    @Test @Config(qualifiers = "w800dp-h1280dp-port-mdpi") fun portraitWrapsActionsStacksNamesAndRotationKeepsSessionAndOpenInput() = withActivity { activity, repo ->
        activity.javaClass.getDeclaredField("editing").apply { isAccessible = true }.set(activity, true); call(activity, "render", true)
        val decor = activity.window.decorView; decor.measure(View.MeasureSpec.makeMeasureSpec(800, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(1280, View.MeasureSpec.EXACTLY)); decor.layout(0, 0, 800, 1280)
        val plan = allViews(decor).filterIsInstance<SeatPlanView>().single(); assertTrue(plan.width > 700); assertTrue(plan.height > 400)
        val container = plan.parent as ViewGroup; assertTrue(container.getChildAt(1).top >= plan.bottom)
        listOf("Klassen", "Sperren", "Klassenliste", "Raster / Verteilung").forEach { label -> val b = allViews(decor).filterIsInstance<android.widget.Button>().first { it.text.toString() == label }; assertTrue(b.right <= (b.parent as View).width); assertTrue(b.bottom <= (b.parent as View).height) }
        val before = Codec.encode(repo.state!!); call(activity, "studentActions", repo.state!!.courses.single().students.first().id, null, false); clickDialog("Notiz mit Anmerkung"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Ungespeicherter Ansatz")
        RuntimeEnvironment.setQualifiers("w1280dp-h800dp-land-mdpi"); activity.onConfigurationChanged(activity.resources.configuration)
        assertNotNull(repo.state); assertEquals(before, Codec.encode(repo.state!!)); assertEquals("Ungespeicherter Ansatz", dialogViews().filterIsInstance<android.widget.EditText>().single().text.toString())
    }
    @Test @Config(qualifiers = "w800dp-h1280dp-port-mdpi") fun tableDatesStayFixedAndScrollHorizontallyWithAlignedRows() = withActivity { activity, repo ->
        repo.update { it.courses.single().apply { repeat(15) { day -> ensureLesson(java.time.LocalDate.of(2026, 9, 8).plusDays(day.toLong()).toString()) }; repeat(2) { addDirectGrade(students.first().id, lessons.first().id, 2) } } }
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); call(activity, "render", false)
        val decor = activity.window.decorView; decor.measure(View.MeasureSpec.makeMeasureSpec(800, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(1280, View.MeasureSpec.EXACTLY)); decor.layout(0, 0, 800, 1280)
        fun tagged(value: String) = allViews(decor).single { it.tag == value }
        val header = tagged("table_fixed_header"); val vertical = tagged("table_vertical_scroll") as android.widget.ScrollView
        fun location(view: View): Pair<Int, Int> { val xy = IntArray(2); view.getLocationOnScreen(xy); return xy[0] to xy[1] }
        val headerPosition = location(header); vertical.scrollTo(0, 700); assertTrue(vertical.scrollY > 0); assertEquals(headerPosition, location(header))
        val dates = tagged("table_header_scroll") as LinkedHorizontalScrollView; val entries = tagged("table_entries_scroll") as LinkedHorizontalScrollView
        entries.scrollTo(420, 0); assertEquals(entries.scrollX, dates.scrollX); assertTrue(dates.scrollX > 0); dates.scrollTo(740, 0); assertEquals(dates.scrollX, entries.scrollX)
        val names = tagged("table_names") as ViewGroup; val cells = tagged("table_cells") as ViewGroup; val dateRow = tagged("table_dates") as ViewGroup
        repeat(30) { index -> assertEquals(location(names.getChildAt(index)).second, location(cells.getChildAt(index)).second) }
        assertEquals(location(dateRow.getChildAt(0)).first, location((cells.getChildAt(0) as ViewGroup).getChildAt(0)).first)
    }
    @Test fun gridExplainsDimensionsAndRedistributionWithoutChangingDataOnOpen() = withActivity { activity, repo ->
        val before = Codec.encode(repo.state!!); call(activity, "gridDialog")
        val labels = dialogViews().filterIsInstance<TextView>().joinToString(" ") { it.text }
        assertTrue(labels.contains("keine Schülerzahlen")); assertTrue(labels.contains("30 Schüler und 6 Sitze pro Reihe ergeben 5 belegte Reihen")); assertTrue(labels.contains("Rastergröße wird dafür nicht verwendet")); assertTrue(labels.contains("Erst nach Bestätigung")); assertTrue(labels.contains("Rasterspalten · Breite")); assertTrue(labels.contains("Rasterzeilen · Höhe")); assertTrue(labels.contains("Belegte Sitzplätze pro Reihe")); assertEquals(before, Codec.encode(repo.state!!))
    }
    @Test fun seatDirectGradeUsesChosenDateWithoutPriorSymbols() = withActivity { activity, repo ->
        val id = repo.state!!.courses.single().students.first().id; call(activity, "studentActions", id, null, false)
        val actions = setDialogDate("2026-10-15"); clickIn(actions, "Note direkt eingeben"); clickDialog("y")
        val c = repo.state!!.courses.single(); assertTrue(c.notes.isEmpty()); assertEquals(2, c.grades.single().value); assertEquals("2026-10-15", c.lesson(c.grades.single().lessonId).date)
        call(activity, "studentActions", id, null, false); clickDialog("Note direkt eingeben"); clickDialog("x"); assertEquals(2, repo.state!!.courses.single().grades.size); assertTrue(repo.state!!.courses.single().notes.isEmpty())
    }
    @Test fun seatDateAppliesToQuickSymbolAndDoesNotChangeOtherEntries() = withActivity { activity, repo ->
        val id = repo.state!!.courses.single().students.first().id; call(activity, "studentActions", id, null, false)
        val actions = setDialogDate("2026-10-16"); clickIn(actions, "−")
        val c = repo.state!!.courses.single(); assertEquals("2026-10-16", c.lesson(c.notes.single().lessonId).date); assertEquals("−", c.notes.single().symbol); assertEquals("", c.notes.single().comment)
    }
    @Test fun individualNoteAndGradeDatesCanBeCorrectedInDialogsWithoutResettingFlags() = withActivity { activity, repo ->
        val c = repo.state!!.courses.single(); val id = c.students.first().id; val lesson = c.lessons.first().id
        repo.update { it.courses.single().apply { repeat(2) { addNote(id, lesson, "−", "Hinweis") }; addGrade(id, lesson, 5).apply { toggleCommunicated(); transferredVersion = version } } }
        call(activity, "studentActions", id, null, false); clickDialog("Letzte Notiz ergänzen"); val noteDialog = setDialogDate("2026-10-17"); clickIn(noteDialog, "Anmerkung und Datum speichern")
        var saved = repo.state!!.courses.single(); assertEquals("2026-10-17", saved.lesson(saved.notes.last().lessonId).date); assertEquals(lesson, saved.notes.first().lessonId)
        call(activity, "history", id, true, null); clickDialog("Note korrigieren"); val gradeDialog = setDialogDate("2026-10-18"); clickIn(gradeDialog, "5")
        saved = repo.state!!.courses.single(); assertEquals("2026-10-18", saved.lesson(saved.grades.single().lessonId).date); assertTrue(saved.grades.single().communicated()); assertTrue(saved.grades.single().transferred()); assertEquals(1, saved.grades.single().version)
    }
    @Test fun sickMarkRenewsAcrossLessonsAndCounterStaysWithoutCreatingAssessments() = withActivity { activity, repo ->
        val id = repo.state!!.courses.single().students.first().id
        repo.update { it.courses.single().apply { listOf("2026-09-10", "2026-09-14", "2026-09-17").forEach { ensureLesson(it) } } }
        fun date(value: String) { activity.javaClass.getDeclaredField("targetDate").apply { isAccessible = true }.set(activity, value); call(activity, "render", true) }
        fun drawn(): List<String> { val plan = allViews(activity.window.decorView).filterIsInstance<SeatPlanView>().single(); plan.layout(0, 0, 1200, 600); plan.fit(); val canvas = Canvas(); plan.draw(canvas); val output = shadowOf(canvas); return (0 until output.textHistoryCount).map { output.getDrawnTextEvent(it).text } }
        date("2026-09-07"); call(activity, "studentActions", id, null, false); clickDialog("Für diesen Termin krank markieren")
        assertEquals(1, repo.state!!.courses.single().sicknessCount(id)); assertTrue(drawn().contains("Krank")); assertFalse(drawn().contains("2k")); org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog().dismiss()
        date("2026-09-10"); assertTrue(drawn().contains("Letzte Stunde krank")); call(activity, "studentActions", id, null, false); clickDialog("Für diesen Termin krank markieren")
        assertEquals(2, repo.state!!.courses.single().sicknessCount(id)); assertTrue(drawn().contains("Krank")); assertTrue(drawn().contains("2k")); org.robolectric.shadows.ShadowAlertDialog.getLatestAlertDialog().dismiss()
        date("2026-09-14"); assertTrue(drawn().contains("Letzte Stunde krank")); date("2026-09-17"); assertFalse(drawn().contains("Letzte Stunde krank")); assertTrue(drawn().contains("2k"))
        val c = repo.state!!.courses.single(); assertTrue(c.notes.isEmpty()); assertTrue(c.grades.isEmpty()); assertTrue(c.rounds.isEmpty())
    }
    @Test fun sickControlUsesChangedStudentWindowDateRatherThanGlobalDate() = withActivity { activity, repo ->
        val id = repo.state!!.courses.single().students.first().id; call(activity, "studentActions", id, null, false)
        val actions = setDialogDate("2026-09-10"); clickIn(actions, "Für diesen Termin krank markieren")
        val c = repo.state!!.courses.single(); assertTrue(c.isSick(id, "2026-09-10")); assertFalse(c.isSick(id, "2026-09-07")); assertEquals(1, c.sicknessCount(id))
        clickDialog("Krankmeldung für diesen Termin entfernen"); assertEquals(0, repo.state!!.courses.single().sicknessCount(id))
    }
    @Test fun tableSicknessCanBeRemovedUndoneAndReopenedAfterUnlock() = withActivity { activity, repo ->
        val c = repo.state!!.courses.single(); val id = c.students.first().id; val lesson = c.lessons.first().id
        call(activity, "tableCell", id, lesson); clickDialog("Für diesen Termin krank markieren"); assertEquals(1, repo.state!!.courses.single().sicknessCount(id))
        clickDialog("Krankmeldung für diesen Termin entfernen"); assertEquals(0, repo.state!!.courses.single().sicknessCount(id)); repo.undo(); assertEquals(1, repo.state!!.courses.single().sicknessCount(id))
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); call(activity, "render", false); assertTrue(allViews(activity.window.decorView).filterIsInstance<TextView>().any { it.text.toString() == "K · krank" })
        repo.lock(); repo.unlock(password); assertTrue(repo.state!!.courses.single().isSick(id, "2026-09-07"))
    }
    @Test fun sicknessOverridesGradeFillAndBothComputerSeatsShareCounterAndTexts() {
        assertEquals(android.graphics.Color.rgb(37, 99, 235), seatFillColor(SicknessState.CURRENT, 2, true)); assertEquals(android.graphics.Color.rgb(219, 234, 254), seatFillColor(SicknessState.PREVIOUS, 2, true)); assertEquals(android.graphics.Color.rgb(71, 85, 105), seatFillColor(SicknessState.NONE, 2, true))
        val c = populated().courses.single(); val id = c.students.first().id; val first = c.lessons.first().id; val second = c.ensureLesson("2026-09-10").id; c.ensureLesson("2026-09-14")
        c.setDualSeatMode(true); c.seats.add(Seat(x = 0, y = 5, studentId = id)); c.setSick(id, first, true); c.setSick(id, second, true); c.addDirectGrade(id, first, 2); c.addDirectGrade(id, second, 3)
        val plan = SeatPlanView(RuntimeEnvironment.getApplication()); plan.entryDate = "2026-09-10"; plan.layout(0, 0, 1200, 600); plan.refresh(c, Settings(), true); val canvas = Canvas(); plan.draw(canvas); val output = shadowOf(canvas); val labels = (0 until output.textHistoryCount).map { output.getDrawnTextEvent(it).text }
        assertEquals(2, labels.count { it == "2k" }); assertEquals(2, labels.count { it == "Krank" }); assertEquals(2, c.sicknessCount(id)); assertEquals(2, c.studentGrades(id).size)
    }
    @Test fun rosterCanBeCopiedFromClassTableAndCheckedAndAnnotatedWithoutTouchingGrades() = withActivity { activity, repo ->
        val source = repo.state!!.courses.single().id
        repo.update { it.course(source).apply { val id = students.first().id; val lesson = lessons.first().id; addNote(id, lesson, "−", "Bewertungsnotiz"); addDirectGrade(id, lesson, 5).toggleCommunicated(); setSick(id, lesson, true) } }
        val before = Codec.gson.toJson(repo.state!!.course(source))
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); call(activity, "render", false); clickMain(activity, "Als Abhakliste kopieren")
        dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Rücklauf KA 1"); clickDialog("Abhakliste speichern")
        val list = repo.state!!.currentChecklist()!!; val row = list.entries.first(); assertEquals(30, list.entries.size); assertTrue(list.entries.all { !it.checked && it.note.isEmpty() }); assertEquals("Rücklauf KA 1", list.title)
        allViews(activity.window.decorView).filterIsInstance<android.widget.CheckBox>().single { it.tag == "checklist-check:${row.id}" }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle()
        assertTrue(repo.state!!.checklist(list.id).entries.first().checked)
        allViews(activity.window.decorView).single { it.tag == "checklist-note:${row.id}" }.performClick(); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Unterschrift fehlt\nMorgen nachfragen"); clickDialog("Notiz speichern")
        assertEquals("Unterschrift fehlt\nMorgen nachfragen", repo.state!!.checklist(list.id).entries.first().note); assertEquals(before, Codec.gson.toJson(repo.state!!.course(source)))
    }
    @Test fun checklistManagerCreatesFreshCopyRenamesSwitchesAndDeletesOnlyOneList() = withActivity { activity, repo ->
        var firstId = ""; repo.update { s -> val list = s.copyRosterToChecklist(s.courses.single().id, "Rücklauf"); firstId = list.id; list.setChecked(list.entries.first().id, true); list.setNote(list.entries.first().id, "Noch offen") }
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "checklists"); call(activity, "render", false)
        clickMain(activity, "Neue leere Kopie"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Wandertag"); clickDialog("Abhakliste speichern")
        val secondId = repo.state!!.activeChecklistId!!; assertTrue(repo.state!!.checklist(secondId).entries.all { !it.checked && it.note.isBlank() }); assertTrue(repo.state!!.checklist(firstId).entries.first().checked)
        clickMain(activity, "Liste umbenennen"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Wandertag Juli"); clickDialog("Abhakliste speichern"); assertEquals("Wandertag Juli", repo.state!!.checklist(secondId).title)
        clickMain(activity, "Abhakliste auswählen"); clickDialog("Rücklauf"); assertEquals(firstId, repo.state!!.activeChecklistId)
        clickMain(activity, "Liste löschen"); clickDialog("Bestätigen"); assertEquals(1, repo.state!!.checklists.size); assertEquals(secondId, repo.state!!.activeChecklistId); assertEquals(30, repo.state!!.courses.single().students.size)
    }
    @Test fun checklistCheckboxRetainsScrollSupportsUndoAndPersistsAcrossUnlock() = withActivity { activity, repo ->
        repo.update { it.copyRosterToChecklist(it.courses.single().id, "Anwesenheit") }; activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "checklists"); call(activity, "render", false)
        fun layout() { val decor = activity.window.decorView; decor.measure(View.MeasureSpec.makeMeasureSpec(1280, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(800, View.MeasureSpec.EXACTLY)); decor.layout(0, 0, 1280, 800); decor.viewTreeObserver.dispatchOnGlobalLayout() }
        layout(); val scroll = allViews(activity.window.decorView).single { it.tag == "checklist_scroll" } as android.widget.ScrollView; scroll.scrollTo(0, 600); val position = scroll.scrollY; assertTrue(position > 0)
        val listId = repo.state!!.activeChecklistId!!; val rowId = repo.state!!.currentChecklist()!!.entries[10].id
        fun toggle() { allViews(activity.window.decorView).filterIsInstance<android.widget.CheckBox>().single { it.tag == "checklist-check:$rowId" }.performClick(); shadowOf(android.os.Looper.getMainLooper()).idle(); layout() }
        toggle(); val restored = allViews(activity.window.decorView).single { it.tag == "checklist_scroll" } as android.widget.ScrollView; assertEquals(position, restored.scrollY); assertEquals(1, repo.state!!.currentChecklist()!!.checkedCount())
        clickMain(activity, "Letzte Eingabe rückgängig"); assertEquals(0, repo.state!!.currentChecklist()!!.checkedCount()); layout(); toggle()
        repo.lock(); repo.unlock(password); assertEquals(listId, repo.state!!.activeChecklistId); assertTrue(repo.state!!.checklist(listId).entries[10].checked)
    }
    @Test @Config(qualifiers = "w800dp-h1280dp-port-mdpi") fun standaloneChecklistOpensInPortraitWithoutOriginalClass() = withActivity { activity, repo ->
        repo.update { s -> s.copyRosterToChecklist(s.courses.single().id, "Wandertag"); s.courses.clear(); s.activeCourseId = null }
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "checklists"); call(activity, "render", false)
        val decor = activity.window.decorView; decor.measure(View.MeasureSpec.makeMeasureSpec(800, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(1280, View.MeasureSpec.EXACTLY)); decor.layout(0, 0, 800, 1280)
        val check = allViews(decor).filterIsInstance<android.widget.CheckBox>().first(); assertTrue(check.width > 400); assertTrue(check.right <= (check.parent as View).width); assertEquals(30, repo.state!!.currentChecklist()!!.entries.size)
    }
    @Test fun modernSeatLayoutRetainsUsableCanvasAndReachableToolbarAtTabletSize() = withActivity { activity, _ ->
        fun layoutAt(width: Int, height: Int) {
            val decor = activity.window.decorView; decor.measure(View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY)); decor.layout(0, 0, width, height)
            val plan = allViews(decor).filterIsInstance<SeatPlanView>().single(); assertTrue("Canvas width", plan.width > width / 2); assertTrue("Canvas height", plan.height > height / 3)
            listOf("Klassen", "Sperren", "Sitzplan", "Klassenliste", "Gesamter Sitzplan").forEach { label -> val b = allViews(decor).filterIsInstance<android.widget.Button>().first { it.text.toString() == label }; assertTrue("Reachable $label", b.width > 0 && b.right <= (b.parent as View).width) }
        }
        layoutAt(1280, 800); layoutAt(960, 600)
    }
    @Test fun planManagerCreatesCopiesRenamesAndSwitchesWithoutDuplicatingClass() = withActivity { activity, repo ->
        val first = repo.state!!.courses.single().currentSeatPlan().id
        call(activity, "seatPlansDialog"); clickDialog("Neuen leeren Sitzplan anlegen"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Labor"); clickDialog("Sitzplan speichern")
        assertEquals("Labor", repo.state!!.courses.single().currentSeatPlan().name); assertTrue(repo.state!!.courses.single().seats.isEmpty())
        call(activity, "seatPlansDialog"); clickDialog("Aktuellen Sitzplan umbenennen"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Raum B"); clickDialog("Sitzplan speichern")
        call(activity, "seatPlansDialog"); clickDialog("Sitzplan 1"); assertEquals(first, repo.state!!.courses.single().currentSeatPlan().id); assertEquals(30, repo.state!!.courses.single().seats.size)
        call(activity, "seatPlansDialog"); clickDialog("Aktuellen Sitzplan kopieren"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Computerraum"); clickDialog("Sitzplan speichern")
        val c = repo.state!!.courses.single(); assertEquals(3, c.seatPlans.size); assertEquals(30, c.students.size); assertEquals(30, c.seats.size); assertEquals("Computerraum", c.currentSeatPlan().name)
        repo.lock(); repo.unlock(password); assertEquals("Computerraum", repo.state!!.courses.single().currentSeatPlan().name); assertEquals(3, repo.state!!.courses.single().seatPlans.size)
    }
    @Test fun observationsOnDifferentPlansShareOneRoundAndAppearInOneClassList() = withActivity { activity, repo ->
        val c = repo.state!!.courses.single(); val id = c.students.first().id; val first = c.currentSeatPlan().id
        call(activity, "studentActions", id, null, false); clickDialog("+")
        call(activity, "seatPlansDialog"); clickDialog("Aktuellen Sitzplan kopieren"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("Raum B"); clickDialog("Sitzplan speichern")
        val second = repo.state!!.courses.single().currentSeatPlan().id; assertNotEquals(first, second)
        call(activity, "studentActions", id, null, false); clickDialog("o"); call(activity, "studentActions", id, null, false); clickDialog("Andere Note eingeben"); clickDialog("y")
        call(activity, "seatPlansDialog"); clickDialog("Sitzplan 1"); val saved = repo.state!!.courses.single(); assertEquals(2, saved.notes.size); assertEquals(1, saved.studentRounds(id).size); assertEquals(2, saved.studentGrades(id).single().value)
        val plan = allViews(activity.window.decorView).filterIsInstance<SeatPlanView>().single(); plan.layout(0, 0, 1200, 600); plan.fit(); val canvas = Canvas(); plan.draw(canvas); val drawn = shadowOf(canvas)
        assertTrue((0 until drawn.textHistoryCount).any { drawn.getDrawnTextEvent(it).text.startsWith("y ") })
        activity.javaClass.getDeclaredField("page").apply { isAccessible = true }.set(activity, "table"); call(activity, "render", false)
        assertEquals(30, allViews(activity.window.decorView).filterIsInstance<TextView>().count { Regex("^\\d+\\. ").containsMatchIn(it.text.toString()) })
    }
    @Test fun roomTemplateUiReusesEmptyRoomAcrossClassesAndPersistsOwnAssignments() = withActivity { activity, repo ->
        val original = repo.state!!.courses.single().id
        call(activity, "seatPlansDialog"); clickDialog("Raum als leere Vorlage speichern"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("R101"); clickDialog("Raumvorlage speichern")
        assertEquals(30, repo.state!!.roomTemplates.single().seats.size); assertTrue(repo.state!!.roomTemplates.single().seats.all { it.studentId == null }); assertEquals(30, repo.state!!.course(original).seats.count { it.studentId != null })
        repo.update { s -> val c = Course(name = "8b", start = "2026-08-01", end = "2027-07-31"); c.students.add(Student(first = "Ben", last = "Beispiel")); c.students.add(Student(first = "Clara", last = "Test")); s.courses.add(c); s.activeCourseId = c.id }
        call(activity, "resetDate"); call(activity, "render", true)
        call(activity, "seatPlansDialog"); clickDialog("Neuen Sitzplan aus Raumvorlage"); clickDialog("R101 verwenden"); clickDialog("Leeren Sitzplan erstellen")
        val target = repo.state!!.course(repo.state!!.activeCourseId!!); val targetId = target.id
        assertEquals("R101", target.currentSeatPlan().name); assertEquals(2, target.seatPlans.size); assertEquals(30, target.seats.size); assertTrue(target.seats.all { it.studentId == null }); assertEquals(2, target.students.size); assertTrue(target.notes.isEmpty()); assertTrue(target.grades.isEmpty())
        call(activity, "seatDialog", target.seats.first().id); val picker = dialogViews().filterIsInstance<android.widget.Spinner>().single()
        assertFalse((0 until picker.adapter.count).any { picker.adapter.getItem(it).toString().contains("Testperson") })
        picker.setSelection((0 until picker.adapter.count).first { picker.adapter.getItem(it).toString().startsWith("Ben") }); clickDialog("Zuordnen / Tauschen")
        assertEquals(target.students.first().id, repo.state!!.course(targetId).seats.first().studentId); assertTrue(repo.state!!.roomTemplates.single().seats.all { it.studentId == null }); assertEquals(30, repo.state!!.course(original).seats.count { it.studentId != null })
        repo.lock(); repo.unlock(password); assertEquals("R101", repo.state!!.roomTemplates.single().name); assertEquals(target.students.first().id, repo.state!!.course(targetId).seats.first().studentId)
    }
    @Test fun roomTemplateRenameAndDeleteUiPreservesDerivedPlanAndClassNotes() = withActivity { activity, repo ->
        repo.update { s -> val c = s.courses.single(); c.addNote(c.students.first().id, c.lessons.first().id, "+"); val room = s.saveRoomTemplate(c.id, "R101"); s.createPlanFromRoom(c.id, room.id, "Raum A") }
        call(activity, "roomTemplatesDialog"); clickDialog("R101 umbenennen"); dialogViews().filterIsInstance<android.widget.EditText>().single().setText("R102"); clickDialog("Raumnamen speichern")
        assertEquals("R102", repo.state!!.roomTemplates.single().name)
        clickDialog("R102 löschen"); clickDialog("Bestätigen")
        assertTrue(repo.state!!.roomTemplates.isEmpty()); assertEquals(2, repo.state!!.courses.single().seatPlans.size); assertEquals("Raum A", repo.state!!.courses.single().currentSeatPlan().name); assertEquals(1, repo.state!!.courses.single().notes.size)
    }
    @Test fun archivingThroughUiClearsEveryPlanAndKeepsSharedAssessment() = withActivity { activity, repo ->
        val id = repo.state!!.courses.single().students.first().id
        repo.update { it.courses.single().apply { val first = currentSeatPlan().id; repeat(2) { addNote(id, lessons.first().id, "+") }; addGrade(id, lessons.first().id, 1); addSeatPlan("Raum B", first) } }
        call(activity, "studentEdit", id); clickDialog("Schüler archivieren"); clickDialog("Bestätigen")
        val c = repo.state!!.courses.single(); assertTrue(c.student(id).archived); assertTrue(c.seatPlans.all { it.seats.none { seat -> seat.studentId == id } }); assertEquals(1, c.studentGrades(id).size)
    }
}
