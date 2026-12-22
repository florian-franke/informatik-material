package de.franke.sitzplan

import android.app.Activity
import android.app.AlertDialog
import android.app.DatePickerDialog
import android.content.ClipData
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.graphics.drawable.StateListDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.*
import java.io.File
import java.nio.charset.CodingErrorAction
import java.nio.charset.StandardCharsets
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale
import java.util.concurrent.Executors

class MainActivity : Activity() {
    private lateinit var repo: Repository
    private val handler = Handler(Looper.getMainLooper())
    private val worker = Executors.newSingleThreadExecutor()
    private val dialogs = mutableSetOf<android.app.Dialog>()
    private val green = Color.rgb(15, 23, 42); private val accent = Color.rgb(15, 118, 110)
    private val ink = Color.rgb(15, 23, 42); private val muted = Color.rgb(100, 116, 139)
    private val paper = Color.rgb(243, 246, 250)
    private val line = Color.rgb(226, 232, 240)
    private var targetDate: String? = null
    private var dayAtSelection = LocalDate.now()
    private var page = "seats"
    private var editing = false
    private var seatView: SeatPlanView? = null
    private var viewPlanKey: String? = null
    private var checklistScroll: ScrollView? = null
    private var checklistScrollId: String? = null
    private val checklistPositions = mutableMapOf<String, Int>()
    private var monthFilter = "Alle Termine"
    private var busy = false
    private var generation = 0
    private var pendingExport: ByteArray? = null
    private var pendingImported: AppState? = null
    private var resumedResult: Pair<Int, Uri>? = null
    private val clockTask = object : Runnable {
        override fun run() {
            if (::repo.isInitialized && repo.state != null && LocalDate.now() != dayAtSelection) { resetDate(); render() }
            handler.postDelayed(this, 20_000)
        }
    }
    private val dateFormat = DateTimeFormatter.ofPattern("dd.MM.yyyy", Locale.GERMANY)
    private fun fmt(date: String): String = runCatching { LocalDate.parse(date).format(dateFormat) }.getOrDefault(date)
    private fun dp(n: Int): Int = (n * resources.displayMetrics.density).toInt()
    private fun state(): AppState = repo.state ?: kotlin.error("Bitte entsperren.")
    private fun course(): Course? = repo.state?.let { s -> s.courses.firstOrNull { it.id == s.activeCourseId } }
    private fun seatLabel(c: Course, student: Student): String = c.seatDisplayName(student)
    private fun bg(color: Int, radius: Int = 14): GradientDrawable = GradientDrawable().apply { setColor(color); cornerRadius = dp(radius).toFloat() }
    private fun column(): LinearLayout = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
    private fun row(): LinearLayout = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
    private fun text(value: String, size: Float = 16f, color: Int = ink, bold: Boolean = false): TextView = TextView(this).apply { text = value; textSize = size; setTextColor(color); typeface = Typeface.create(if (bold) "sans-serif-medium" else "sans-serif", Typeface.NORMAL); includeFontPadding = false; setPadding(dp(4), dp(6), dp(4), dp(6)) }
    private fun button(label: String, primary: Boolean = false, action: () -> Unit): Button = Button(this).apply {
        text = label; textSize = 13f; isAllCaps = false; minHeight = dp(48); minimumHeight = dp(48); minWidth = 0; minimumWidth = 0
        typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL); includeFontPadding = false
        setPadding(dp(16), dp(10), dp(16), dp(10)); stateListAnimator = null
        val colours = android.content.res.ColorStateList(arrayOf(intArrayOf(-android.R.attr.state_enabled), intArrayOf()), intArrayOf(Color.rgb(148, 163, 184), if (primary) Color.WHITE else ink))
        setTextColor(colours); backgroundTintList = null
        background = RippleDrawable(android.content.res.ColorStateList.valueOf(if (primary) Color.argb(40, 255, 255, 255) else Color.argb(24, 15, 118, 110)), bg(if (primary) accent else Color.rgb(235, 241, 246)), bg(Color.WHITE))
        layoutParams = LinearLayout.LayoutParams(-1, -2).apply { setMargins(0, dp(4), 0, dp(4)) }
        setOnClickListener { safe(action) }
    }
    private fun field(hint: String, value: String = "", multi: Boolean = false): EditText = EditText(this).apply {
        this.hint = hint; setText(value); textSize = 16f; setTextColor(ink)
        inputType = if (multi) InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_MULTI_LINE else InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
        if (multi) { minLines = 3; gravity = Gravity.TOP } else setSingleLine(true)
        setHintTextColor(muted); minHeight = dp(54); setPadding(dp(14), dp(12), dp(14), dp(12)); setSelectAllOnFocus(true)
        backgroundTintList = null
        background = StateListDrawable().apply {
            addState(intArrayOf(android.R.attr.state_focused), bg(Color.WHITE).apply { setStroke(dp(2), accent) })
            addState(intArrayOf(), bg(Color.rgb(248, 250, 252)).apply { setStroke(dp(1), line) })
        }
        layoutParams = LinearLayout.LayoutParams(-1, -2).apply { setMargins(0, dp(5), 0, dp(5)) }
    }
    private fun LinearLayout.add(view: View, weight: Float = 0f) { addView(view, LinearLayout.LayoutParams(if (weight > 0) 0 else ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, weight).apply { setMargins(dp(3), dp(2), dp(3), dp(2)) }) }
    private fun content(): LinearLayout = column().apply { setPadding(dp(22), dp(10), dp(22), dp(18)) }
    private fun show(title: String, body: View, configure: AlertDialog.Builder.() -> Unit = {}): AlertDialog {
        val scroll = ScrollView(this).apply { isFillViewport = true; addView(body) }
        val dialog = AlertDialog.Builder(this).setTitle(title).setView(scroll).setNegativeButton("Schließen", null).apply(configure).create()
        track(dialog); dialog.show(); styleDialog(dialog)
        return dialog
    }
    private fun styleDialog(dialog: AlertDialog) {
        dialog.window?.apply { setBackgroundDrawable(bg(Color.WHITE, 24)); setDimAmount(.36f); setLayout(minOf(dp(720), (resources.displayMetrics.widthPixels * .92).toInt()), ViewGroup.LayoutParams.WRAP_CONTENT); setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE) }
        listOf(AlertDialog.BUTTON_NEGATIVE, AlertDialog.BUTTON_POSITIVE, AlertDialog.BUTTON_NEUTRAL).forEach { which -> dialog.getButton(which)?.apply { isAllCaps = false; setTextColor(accent); minHeight = dp(48) } }
    }
    private fun track(dialog: android.app.Dialog) { dialogs.add(dialog); dialog.setOnDismissListener { dialogs.remove(dialog) }; dialog.window?.addFlags(WindowManager.LayoutParams.FLAG_SECURE) }
    private fun confirm(title: String, message: String, action: () -> Unit) {
        val dialog = AlertDialog.Builder(this).setTitle(title).setMessage(message).setNegativeButton("Abbrechen", null).setPositiveButton("Bestätigen") { _, _ -> safe(action) }.create(); track(dialog); dialog.show(); styleDialog(dialog)
    }
    private fun error(message: String) { if (!isFinishing) { val d = AlertDialog.Builder(this).setTitle("Hinweis").setMessage(message).setPositiveButton("OK", null).create(); track(d); d.show(); styleDialog(d) } }
    private fun safe(action: () -> Unit) { try { action() } catch (e: Exception) { error(e.message ?: "Die Aktion konnte nicht abgeschlossen werden.") } }
    private fun mutate(undo: Boolean = false, resetFit: Boolean = false, action: (AppState) -> Unit): Boolean = try {
        repo.update(undo, action); render(resetFit); true
    } catch (e: Exception) { error("Nicht gespeichert: ${e.message ?: "Speicherfehler"}"); false }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState); window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        repo = Repository(File(noBackupFilesDir, "unterricht.vault"))
        handler.post(clockTask); login()
    }
    override fun onStop() { super.onStop(); handler.removeCallbacks(clockTask) }
    override fun onResume() { super.onResume(); handler.removeCallbacks(clockTask); handler.post(clockTask) }
    override fun onDestroy() { handler.removeCallbacksAndMessages(null); repo.lock(); worker.shutdown(); super.onDestroy() }
    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        if (repo.state == null) login() else render(true)
        dialogs.toList().filterIsInstance<AlertDialog>().forEach { styleDialog(it) }
    }
    private fun lock() {
        if (!::repo.isInitialized) return
        generation++; dialogs.toList().forEach { it.dismiss() }; repo.lock(); pendingImported = null; pendingExport?.fill(0); pendingExport = null; afterBackupExport = null
        seatView = null; viewPlanKey = null; checklistScroll = null; checklistScrollId = null; checklistPositions.clear(); busy = false; login()
    }
    private fun login() {
        val existing = repo.exists()
        val root = row().apply { gravity = Gravity.CENTER; setPadding(dp(28), dp(24), dp(28), dp(24)); background = GradientDrawable(GradientDrawable.Orientation.TL_BR, intArrayOf(green, Color.rgb(23, 55, 67))) }
        if (resources.configuration.screenWidthDp >= 960) {
            val intro = column().apply { setPadding(0, 0, dp(44), 0) }
            intro.addView(text("S / L", 22f, Color.WHITE, true).apply { gravity = Gravity.CENTER; background = bg(accent, 18) }, LinearLayout.LayoutParams(dp(72), dp(64)))
            intro.addView(text("Mehr Überblick.\nMehr Zeit für deine Klasse.", 30f, Color.WHITE, true).apply { setPadding(0, dp(22), 0, dp(16)) })
            intro.addView(text("Sitzplätze ordnen. Beobachtungen festhalten.\nDen Unterricht im Blick behalten.", 16f, Color.rgb(190, 211, 220)))
            intro.addView(text("●  Offline     ●  Verschlüsselt     ●  Privat", 13f, Color.rgb(153, 226, 208)).apply { setPadding(0, dp(28), 0, 0) })
            root.addView(intro, LinearLayout.LayoutParams(dp(370), -2))
        }
        val card = content().apply { setPadding(dp(30), dp(24), dp(30), dp(24)); background = bg(Color.WHITE, 24); elevation = dp(10).toFloat() }
        card.addView(text("SITZPLAN LOKAL", 11f, accent, true).apply { letterSpacing = .14f })
        card.addView(text(if (existing) "Willkommen zurück." else "Dein Unterricht.\nLokal geschützt.", 28f, ink, true))
        card.addView(text(if (existing) "Entsperre deinen verschlüsselten Datenbestand." else "Lege ein Passwort fest. Auch kurze Passwörter sind möglich. Alle Daten bleiben auf diesem Gerät.", 14f, muted))
        card.addView(text("PASSWORT", 11f, muted, true).apply { setPadding(dp(4), dp(18), dp(4), dp(8)); letterSpacing = .08f })
        val passwordField = PasswordField(this); val password = passwordField.input; card.addView(passwordField)
        val status = text("", 13f, muted); card.addView(status)
        val submit = button(if (existing) "Entsperren" else "Geschützten Datenbestand anlegen", true) {}
        submit.setOnClickListener {
            if (busy) return@setOnClickListener
            val chars = password.text.toString().toCharArray()
            if (chars.isEmpty()) { chars.fill('\u0000'); error("Bitte ein Passwort eingeben."); return@setOnClickListener }
            busy = true; submit.isEnabled = false; passwordField.clear(); status.text = "Verschlüsselung wird geöffnet …"
            val token = generation
            worker.execute {
                val result = runCatching { if (existing) repo.unlock(chars) else repo.create(chars) }
                chars.fill('\u0000')
                runOnUiThread {
                    if (token != generation || isDestroyed) { repo.lock(); return@runOnUiThread }
                    busy = false
                    result.onSuccess { resetDate(); render(true); resumedResult?.let { resumedResult = null; processFile(it.first, it.second) } }
                        .onFailure { submit.isEnabled = true; status.text = "Entsperren nicht möglich. Bitte Passwort und Datei prüfen." }
                }
            }
        }
        card.addView(submit)
        if (existing) card.addView(button("Passwort vergessen / Datenbestand zurücksetzen") { confirm("Lokalen Datenbestand löschen?", "Alle internen Klassen, Notizen und Noten werden entfernt. Ohne passende Sicherungsdatei sind sie verloren. Exportierte Dateien bleiben erhalten.") { repo.reset(); login() } })
        card.addView(text("Offline · Verschlüsselt · Ohne Konto", 12f, muted))
        root.addView(card, LinearLayout.LayoutParams(minOf(dp(480), resources.displayMetrics.widthPixels - dp(56)), ViewGroup.LayoutParams.WRAP_CONTENT))
        setContentView(ScrollView(this).apply { isFillViewport = true; setBackgroundColor(green); addView(root, FrameLayout.LayoutParams(-1, -1)) })
    }
    private fun resetDate() { dayAtSelection = LocalDate.now(); targetDate = course()?.targetDate(dayAtSelection) }
    private fun lessonFor(c: Course, date: String? = targetDate): Lesson {
        require(date != null) { "Bitte zuerst ein Eintragsdatum wählen oder einen Unterrichtstermin anlegen." }
        return c.ensureLesson(date)
    }
    private fun render(resetFit: Boolean = false) {
        checklistScrollId?.let { id -> checklistScroll?.let { checklistPositions[id] = it.scrollY } }
        checklistScroll = null; checklistScrollId = null
        if (repo.state == null) { login(); return }
        val c = course()
        if (c != null && targetDate != null && c.lessons.none { it.date == targetDate }) resetDate()
        val compact = resources.configuration.screenWidthDp < 900
        val root = column().apply { setBackgroundColor(paper) }
        val top = row().apply { setPadding(dp(20), dp(10), dp(16), dp(10)); setBackgroundColor(green) }
        top.addView(text("S / L", 16f, Color.WHITE, true).apply { gravity = Gravity.CENTER; background = bg(accent, 14) }, LinearLayout.LayoutParams(dp(58), dp(48)).apply { setMargins(0, 0, dp(16), 0) })
        val heading = column(); heading.addView(text(c?.name ?: "Klassen einrichten", 21f, Color.WHITE, true)); heading.addView(text(c?.let { listOf(it.subject, it.year, "${it.activeStudents().size} Schüler").filter { value -> value.isNotBlank() }.joinToString("  ·  ") } ?: "Privat auf deinem Tablet", 12f, Color.rgb(190, 207, 221)))
        top.addView(heading, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        val globalActions = listOf(button("Klassen") { chooseCourse() }, button("Einstellungen") { settingsDialog() }, button("Sicherung") { backupMenu() }, button("Sperren") { lock() })
        if (!compact) globalActions.forEach { top.add(it) }
        root.addView(top)
        if (compact) root.addView(ActionFlow(this).apply { setPadding(dp(16), 0, dp(16), dp(10)); setBackgroundColor(green); globalActions.forEach { addView(it) } })
        if (page == "checklists") {
            val tabs = ActionFlow(this).apply { setPadding(dp(16), dp(7), dp(16), dp(7)); setBackgroundColor(Color.WHITE) }
            tabs.addView(button("Sitzplan") { page = "seats"; render(true) }); tabs.addView(button("Klassenliste") { page = "table"; render() }); tabs.addView(button("Abhaklisten", true) { checklistChooser() }); root.addView(tabs)
            root.addView(checklistPage(), LinearLayout.LayoutParams(-1, 0, 1f)); setContentView(root); return
        }
        if (c == null && state().checklists.isNotEmpty()) root.addView(button("Abhaklisten öffnen") { page = "checklists"; render() })
        if (c == null) {
            val welcome = content().apply { background = bg(Color.WHITE, 24); setPadding(dp(32), dp(28), dp(32), dp(28)) }; welcome.addView(text("BEREIT FÜR DEINE KLASSE", 11f, accent, true)); welcome.addView(text("Ein Platz für jeden Schüler.", 28f, ink, true)); welcome.addView(text("Lege deine erste Klasse an. Danach kannst du Namen eingeben, den Sitzplan aufbauen und Beobachtungen mit zwei Berührungen erfassen.", 18f, muted)); welcome.addView(button("Erste Klasse anlegen", true) { courseDialog() }); root.addView(welcome, LinearLayout.LayoutParams(-1, -2).apply { setMargins(dp(28), dp(28), dp(28), dp(28)) }); setContentView(root); return
        }
        val nav = ActionFlow(this).apply { setPadding(dp(16), dp(7), dp(16), dp(7)); setBackgroundColor(Color.WHITE) }
        nav.addView(button("Sitzplan", page == "seats") { page = "seats"; editing = false; render(true) })
        nav.addView(button("Klassenliste", page == "table") { page = "table"; editing = false; render() })
        nav.addView(button("Abhaklisten") { page = "checklists"; editing = false; render() })
        nav.addView(button("Namen & Import") { studentsDialog() }); nav.addView(button("Unterrichtstage") { timetableDialog() })
        nav.addView(button("Eintrag: ${targetDate?.let { fmt(it) } ?: "Datum wählen"}", targetDate != dayAtSelection.toString()) { chooseDate() })
        root.addView(nav)
        if (targetDate != LocalDate.now().toString()) root.addView(text("Heute: ${fmt(LocalDate.now().toString())}  ·  ${targetDate?.let { "Einträge werden dem ${fmt(it)} zugeordnet." } ?: "Bitte zuerst ein Eintragsdatum wählen."}", 12f, accent).apply { setPadding(dp(18), 0, 0, 0) })
        if (page == "table") root.addView(table(c), LinearLayout.LayoutParams(-1, 0, 1f))
        else {
            val toolbar = ActionFlow(this).apply { setPadding(dp(16), dp(4), dp(16), dp(4)) }
            toolbar.addView(button("Pläne: ${c.currentSeatPlan().name}") { seatPlansDialog() }.apply { maxWidth = dp(255); setSingleLine(true); ellipsize = android.text.TextUtils.TruncateAt.END })
            toolbar.addView(button(if (editing) "Bearbeiten beenden" else "Sitzplan bearbeiten", editing) { editing = !editing; render(true) })
            toolbar.addView(button("Gesamter Sitzplan") { seatView?.fit(); if (state().settings.rememberZoom) mutate { it.course(c.id).apply { zoom = 1f; panX = 0f; panY = 0f } } })
            if (editing) { toolbar.addView(button("Raster / Verteilung") { gridDialog() }) }
            val help = if (editing) "Plätze und Namen ziehen" else "Schüler → +  o  −"
            if (!compact) toolbar.addView(text(help, 12f, muted))
            root.addView(toolbar)
            val body = row().apply { orientation = if (compact) LinearLayout.VERTICAL else LinearLayout.HORIZONTAL; setPadding(dp(16), dp(4), dp(16), dp(8)) }
            val planKey = "${c.id}/${c.currentSeatPlan().id}"
            val plan = if (seatView == null || viewPlanKey != planKey) SeatPlanView(this).also { seatView = it; viewPlanKey = planKey } else seatView!!
            (plan.parent as? ViewGroup)?.removeView(plan)
            plan.background = bg(Color.WHITE, 20); plan.clipToOutline = true; plan.elevation = dp(1).toFloat()
            plan.editing = editing; plan.entryDate = targetDate; plan.refresh(c, state().settings, resetFit)
            plan.onSeat = { seatId -> if (editing) seatDialog(seatId) else c.seats.firstOrNull { it.id == seatId }?.studentId?.let { studentActions(it) } }
            plan.onEmpty = { x, y -> if (mutate { it.course(c.id).seats.add(Seat(x = x, y = y)) }) seatDialog(course()!!.seats.last().id) }
            plan.onMove = { id, x, y -> mutate { it.course(c.id).moveSeat(id, x, y) } }
            plan.onAssign = { id, studentId -> mutate { it.course(c.id).assignSeat(id, studentId) } }
            plan.onViewport = { zoom, x, y -> if (state().settings.rememberZoom) mutate { it.course(c.id).apply { this.zoom = zoom; panX = x; panY = y } } }
            body.addView(plan, LinearLayout.LayoutParams(if (compact) -1 else 0, if (compact) 0 else -1, 1f))
            val unassigned = c.activeStudents().filter { s -> c.seats.none { it.studentId == s.id } }
            if (editing || unassigned.isNotEmpty()) {
                val rail = column().apply { setPadding(dp(12), dp(8), dp(12), dp(8)); background = bg(Color.WHITE, 20) }
                rail.addView(text(if (editing) "NAMEN ZUORDNEN" else "OHNE SITZPLATZ", 11f, accent, true))
                val names = column()
                val shown = if (editing) c.activeStudents() else unassigned
                shown.forEach { student ->
                    val count = c.assignedSeatCount(student.id)
                    val canAssign = !c.dualSeats || count < c.seatLimit()
                    val label = if (editing && c.dualSeats) "${seatLabel(c, student)} · $count/${c.seatLimit()} Plätze" else (if (count > 0) "✓ " else "") + seatLabel(c, student)
                    val b = button(label) { if (editing) { error("Ziehe den Namen auf einen Sitzplatz oder tippe den gewünschten Platz an.") } else studentActions(student.id) }
                    b.isEnabled = !editing || canAssign
                    b.setOnLongClickListener { if (editing && canAssign) { b.startDragAndDrop(ClipData.newPlainText("Schüler", student.id), View.DragShadowBuilder(b), null, 0); true } else false }; names.addView(b)
                }
                rail.addView(ScrollView(this).apply { addView(names) }, LinearLayout.LayoutParams(-1, 0, 1f)); body.addView(rail, LinearLayout.LayoutParams(if (compact) -1 else dp(205), if (compact) dp(160) else -1).apply { setMargins(if (compact) 0 else dp(12), if (compact) dp(12) else 0, 0, 0) })
            }
            root.addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
            if (resetFit) plan.post { plan.fit(); plan.restoreViewport() }
        }
        val footer = row().apply { setPadding(dp(18), 0, dp(18), dp(4)) }
        footer.addView(text("● Lokal gespeichert · Grau: Noten · Blau: krank · Hellblau: letzte Stunde krank · 2k: zweimal krank", 11f, muted), LinearLayout.LayoutParams(0, -2, 1f))
        if (repo.canUndo()) footer.add(button("Letzte Eingabe rückgängig") { safe { repo.undo(); render() } })
        root.addView(footer); setContentView(root)
    }

    private fun checklistPage(): View {
        val body = column().apply { setPadding(dp(16), dp(10), dp(16), dp(8)) }
        val current = state().currentChecklist()
        val actions = ActionFlow(this)
        actions.addView(button("Klassenliste als Abhakliste kopieren", true) { checklistNameDialog() }.apply { isEnabled = course() != null })
        actions.addView(button("Abhakliste auswählen") { checklistChooser() })
        if (current != null) {
            actions.addView(button("Liste umbenennen") { checklistNameDialog(renameId = current.id) })
            actions.addView(button("Neue leere Kopie") { checklistNameDialog(copyId = current.id) })
            actions.addView(button("Liste löschen") { confirm("Abhakliste löschen?", "Die Liste „${current.title}“ mit ihren Häkchen und Notizen wird gelöscht. Die ursprüngliche Klasse und ihre Bewertungen bleiben erhalten.") { if (mutate { it.removeChecklist(current.id) }) checklistPositions.remove(current.id) } })
        }
        body.addView(actions)
        if (current == null) {
            body.addView(text("Noch keine Abhakliste", 25f, ink, true)); body.addView(text("Kopiere die Namen einer Klasse, beispielsweise für Rückläufer oder einen Wandertag. Pro Person kannst du ein Häkchen setzen und eine eigene Notiz speichern.", 17f, muted)); return body
        }
        body.addView(text(current.title, 24f, ink, true))
        body.addView(text("${current.sourceLabel} · ${current.checkedCount()} von ${current.entries.size} abgehakt", 14f, accent, true))
        body.addView(text("Eigenständige Namensliste. Häkchen antippen; Notizen pro Person öffnen und speichern.", 12f, muted))
        val rows = column()
        current.entries.forEachIndexed { index, entry ->
            val card = column().apply { background = bg(Color.WHITE); setPadding(dp(12), dp(6), dp(12), dp(8)) }
            val line = row()
            val check = CheckBox(this).apply { text = "${index + 1}. ${entry.name}"; textSize = 16f; setTextColor(ink); minHeight = dp(52); isChecked = entry.checked; tag = "checklist-check:${entry.id}" }
            check.setOnCheckedChangeListener(object : CompoundButton.OnCheckedChangeListener {
                override fun onCheckedChanged(buttonView: CompoundButton, value: Boolean) {
                    if (!mutate(undo = true) { it.checklist(current.id).setChecked(entry.id, value) }) { buttonView.setOnCheckedChangeListener(null); buttonView.isChecked = entry.checked; buttonView.setOnCheckedChangeListener(this) }
                }
            })
            line.addView(check, LinearLayout.LayoutParams(0, -2, 1f))
            line.add(button(if (entry.note.isBlank()) "Notiz" else "Notiz bearbeiten") { checklistNoteDialog(current.id, entry.id) }.apply { tag = "checklist-note:${entry.id}" })
            card.addView(line)
            if (entry.note.isNotBlank()) card.addView(text(entry.note, 14f, muted))
            rows.addView(card, LinearLayout.LayoutParams(-1, -2).apply { setMargins(0, dp(4), 0, dp(4)) })
        }
        val scroll = ScrollView(this).apply { tag = "checklist_scroll"; addView(rows) }
        checklistScroll = scroll; checklistScrollId = current.id
        val restore = checklistPositions[current.id] ?: 0
        scroll.viewTreeObserver.addOnGlobalLayoutListener(object : android.view.ViewTreeObserver.OnGlobalLayoutListener {
            override fun onGlobalLayout() { if (scroll.height > 0) { scroll.viewTreeObserver.removeOnGlobalLayoutListener(this); scroll.scrollTo(0, restore) } }
        })
        body.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        if (repo.canUndo()) body.addView(button("Letzte Eingabe rückgängig") { repo.undo(); render() })
        return body
    }
    private fun checklistChooser() {
        val body = content()
        if (state().checklists.isEmpty()) body.addView(text("Noch keine Abhaklisten vorhanden.", 16f, muted))
        state().checklists.forEach { list ->
            body.addView(button(list.title) { if (mutate { it.activeChecklistId = list.id }) { page = "checklists"; dialogs.toList().forEach { it.dismiss() }; render() } })
            body.addView(text("${list.sourceLabel} · ${list.checkedCount()}/${list.entries.size}", 13f, muted))
        }
        body.addView(button("Klassenliste als Abhakliste kopieren", true) { checklistNameDialog() }.apply { isEnabled = course() != null }); show("Abhakliste auswählen", body)
    }
    private fun checklistNameDialog(renameId: String? = null, copyId: String? = null) {
        val c = course(); if (renameId == null && copyId == null && c == null) { error("Bitte zuerst eine Klasse auswählen."); return }
        val body = content()
        body.addView(text(if (renameId != null) "Bezeichnung ändern" else "Es werden nur die Namen übernommen. Neue Listen beginnen ohne Häkchen und ohne Notizen. Vorhandene Noten, Bewertungsnotizen und Krankmeldungen werden nicht kopiert. Die Liste bleibt als eigene Momentaufnahme bestehen.", 14f, muted))
        val existing = renameId?.let { state().checklist(it).title }
        val title = field("Bezeichnung", existing ?: copyId?.let { state().checklist(it).title + " – Kopie" } ?: "${c!!.name} – Abhakliste")
        title.id = View.generateViewId(); body.addView(text("Bezeichnung der Abhakliste", 13f, ink, true).apply { labelFor = title.id }); body.addView(title)
        show(if (renameId != null) "Abhakliste umbenennen" else "Abhakliste erstellen", body)
        body.addView(button("Abhakliste speichern", true) {
            if (mutate { state -> when { renameId != null -> state.renameChecklist(renameId, title.text.toString()); copyId != null -> state.copyChecklistNames(copyId, title.text.toString()); else -> state.copyRosterToChecklist(c!!.id, title.text.toString()) } }) { dialogs.toList().forEach { it.dismiss() }; page = "checklists"; render() }
        })
    }
    private fun checklistNoteDialog(listId: String, entryId: String) {
        val entry = state().checklist(listId).entries.first { it.id == entryId }; val body = content()
        body.addView(text(entry.name, 18f, ink, true)); val note = field("Notiz (optional, bis 2000 Zeichen)", entry.note, multi = true).apply { filters = arrayOf(android.text.InputFilter.LengthFilter(2000)); setSelectAllOnFocus(false) }
        note.id = View.generateViewId(); body.addView(text("Notiz zu dieser Person", 13f, ink, true).apply { labelFor = note.id }); body.addView(note)
        body.addView(text("Ein leeres Feld entfernt nur diese Notiz.", 12f, muted)); val dialog = show("Notiz zur Abhakliste", body)
        body.addView(button("Notiz speichern", true) { if (mutate(undo = true) { it.checklist(listId).setNote(entryId, note.text.toString()) }) dialog.dismiss() })
    }
    private fun chooseCourse() {
        val body = content()
        state().courses.forEach { c -> body.addView(button("${c.name} · ${c.subject} · ${c.year}", c.id == state().activeCourseId) { dialogs.toList().forEach { it.dismiss() }; if (mutate { it.activeCourseId = c.id }) { editing = false; monthFilter = "Alle Termine"; resetDate(); render(true) } }) }
        body.addView(button("Neue Klasse anlegen", true) { courseDialog() })
        if (course() != null) body.addView(button("Aktuelle Klasse bearbeiten") { courseDialog(course()!!.id) })
        show("Klassen", body)
    }
    private fun seatPlansDialog() {
        val c = course() ?: return; val body = content()
        body.addView(text("Alle Sitzpläne dieser Klasse verwenden dieselbe Klassenliste und gemeinsame Notizen, Durchgänge und Noten.", 14f, muted))
        val selected = c.currentSeatPlan()
        c.seatPlans.forEach { plan -> body.addView(button((if (plan.id == selected.id) "✓ " else "") + plan.name, plan.id == selected.id) {
            dialogs.toList().forEach { it.dismiss() }; mutate(resetFit = true) { it.course(c.id).selectSeatPlan(plan.id) }
        }) }
        body.addView(button("Neuen leeren Sitzplan anlegen", true) { seatPlanNameDialog() })
        body.addView(button("Aktuellen Sitzplan kopieren") { seatPlanNameDialog(copyFrom = selected.id) })
        body.addView(button("Raum als leere Vorlage speichern") { saveRoomDialog() })
        body.addView(button("Neuen Sitzplan aus Raumvorlage") { roomTemplatesDialog() })
        body.addView(button("Aktuellen Sitzplan umbenennen") { seatPlanNameDialog(renameId = selected.id) })
        body.addView(button("Aktuellen Sitzplan löschen") { confirm("Sitzplan löschen?", "Nur der Sitzplan „${selected.name}“ mit seinen Sitzpositionen wird entfernt. Die gemeinsame Klassenliste, Notizen und Noten bleiben erhalten. Mindestens ein Plan muss bestehen bleiben.") {
            if (mutate(resetFit = true) { it.course(c.id).removeSeatPlan(selected.id) }) dialogs.toList().forEach { it.dismiss() }
        } })
        show("Sitzpläne · ${c.name}", body)
    }
    private fun saveRoomDialog() {
        val c = course() ?: return; val body = content()
        body.addView(text("Gespeichert werden Raster, Sitzplatzpositionen und Computerraum-Option. Alle Schülerzuordnungen werden aus der Vorlage entfernt. Die Vorlage ist für alle Klassen verwendbar; der aktuelle Sitzplan bleibt unverändert.", 14f, muted))
        val label = field("Name des Raums", c.currentSeatPlan().name); body.addView(label); show("Leere Raumvorlage speichern", body)
        body.addView(button("Raumvorlage speichern", true) { if (mutate { it.saveRoomTemplate(c.id, label.text.toString()) }) dialogs.toList().forEach { it.dismiss() } })
    }
    private fun roomTemplatesDialog() {
        val c = course() ?: return; val body = content()
        body.addView(text("Raumvorlagen enthalten nur die leere Anordnung. Sie erzeugen einen zusätzlichen Sitzplan der aktuellen Klasse; vorhandene Pläne und Bewertungen bleiben erhalten.", 14f, muted))
        if (state().roomTemplates.isEmpty()) body.addView(text("Noch keine Raumvorlage gespeichert. Lege Sitzplätze an und wähle danach „Raum als leere Vorlage speichern“.", 15f, muted))
        state().roomTemplates.forEach { room ->
            body.addView(text("${room.name} · ${room.seats.size} Plätze", 16f, ink, true))
            body.addView(button("${room.name} verwenden", true) {
                val nameBody = content(); val name = field("Name des neuen Sitzplans", room.name); nameBody.addView(name); show("Leeren Raum für ${c.name} verwenden", nameBody)
                nameBody.addView(button("Leeren Sitzplan erstellen", true) { if (mutate(resetFit = true) { it.createPlanFromRoom(c.id, room.id, name.text.toString()) }) dialogs.toList().forEach { it.dismiss() } })
            })
            body.addView(button("${room.name} umbenennen") {
                val renameBody = content(); val name = field("Neuer Raumname", room.name); renameBody.addView(name); show("Raumvorlage umbenennen", renameBody)
                renameBody.addView(button("Raumnamen speichern", true) { if (mutate { it.renameRoomTemplate(room.id, name.text.toString()) }) { dialogs.toList().forEach { it.dismiss() }; roomTemplatesDialog() } })
            })
            body.addView(button("${room.name} löschen") { confirm("Raumvorlage löschen?", "Nur die leere Vorlage „${room.name}“ wird gelöscht. Bereits daraus erzeugte Sitzpläne und ihre Klassenbewertungen bleiben erhalten.") { if (mutate { it.removeRoomTemplate(room.id) }) { dialogs.toList().forEach { it.dismiss() }; roomTemplatesDialog() } } })
        }
        show("Leere Raumvorlagen", body)
    }
    private fun seatPlanNameDialog(copyFrom: String? = null, renameId: String? = null) {
        val c = course() ?: return; val body = content()
        val label = field("Name des Sitzplans", renameId?.let { id -> c.seatPlans.first { it.id == id }.name }.orEmpty()); body.addView(label)
        show(if (renameId != null) "Sitzplan umbenennen" else "Sitzplan anlegen", body)
        body.addView(button("Sitzplan speichern", true) {
            if (mutate(resetFit = true) { state -> val cc = state.course(c.id); if (renameId != null) cc.renameSeatPlan(renameId, label.text.toString()) else cc.addSeatPlan(label.text.toString(), copyFrom) }) dialogs.toList().forEach { it.dismiss() }
        })
    }
    private fun courseDialog(id: String? = null) {
        val c = id?.let { state().course(it) }
        val body = content(); val name = field("Klasse, z. B. 7a", c?.name.orEmpty()); val subject = field("Fach (optional)", c?.subject.orEmpty())
        val today = LocalDate.now(); val yearStart = if (today.monthValue >= 8) today.year else today.year - 1
        val year = field("Schuljahr", c?.year ?: "$yearStart/${yearStart + 1}"); val start = field("Beginn JJJJ-MM-TT", c?.start ?: "$yearStart-08-01"); val end = field("Ende JJJJ-MM-TT", c?.end ?: "${yearStart + 1}-07-31")
        body.addView(text("Zeitraum: Datumsformat JJJJ-MM-TT. Unterrichtstage werden danach separat eingerichtet.", 13f, muted))
        listOf("Klassenbezeichnung" to name, "Fach (optional)" to subject, "Schuljahr" to year, "Beginn des Schuljahres (JJJJ-MM-TT)" to start, "Ende des Schuljahres (JJJJ-MM-TT)" to end).forEach { (label, input) ->
            input.id = View.generateViewId()
            body.addView(text(label, 13f, ink, true).apply { labelFor = input.id }); body.addView(input)
        }
        val dialog = show(if (c == null) "Neue Klasse" else "Klasse bearbeiten", body)
        body.addView(button("Klasse speichern", true) {
            require(name.text.isNotBlank()); val a = requireDate(start.text.toString().trim()); val b = requireDate(end.text.toString().trim()); require(a <= b && b <= a.plusYears(2)) { "Bitte einen gültigen Zeitraum bis zwei Jahre wählen." }
            if (mutate(resetFit = true) { s ->
                if (id == null) { val created = Course(name = name.text.toString().trim(), subject = subject.text.toString().trim(), year = year.text.toString().trim(), start = a.toString(), end = b.toString()); s.courses.add(created); s.activeCourseId = created.id }
                else s.course(id).apply { this.name = name.text.toString().trim(); this.subject = subject.text.toString().trim(); this.year = year.text.toString().trim(); this.start = a.toString(); this.end = b.toString() }
            }) { dialog.dismiss(); resetDate(); render(true) }
        })
    }
    private fun studentsDialog() {
        val c = course() ?: return; val body = content()
        val actions = row(); actions.add(button("Schüler hinzufügen", true) { studentEdit() }); actions.add(button("Mehrere Namen eingeben") { bulkStudents() }); actions.add(button("CSV importieren") { pickFile(101) }); body.addView(actions)
        c.students.sortedBy { it.sortName() }.forEach { student -> body.addView(button(student.name() + if (student.archived) " · archiviert" else "") { studentEdit(student.id) }) }
        show("Klassenliste einrichten", body)
    }
    private fun studentEdit(studentId: String? = null) {
        val c = course() ?: return; val student = studentId?.let { c.student(it) }; val body = content()
        if (student != null && (student.first.isBlank() || student.last.isBlank()) && student.full.isNotBlank()) body.addView(text("Bisher gespeicherter Name: ${student.full}\nBitte Vorname und Nachname getrennt ergänzen. Bewertungen und Sitzplatz bleiben erhalten.", 14f, muted))
        val last = field("Nachname", student?.last.orEmpty()); val first = field("Vorname", student?.first.orEmpty()); val nickname = field("Spitzname im Sitzplan (optional)", student?.nickname.orEmpty())
        listOf(last, first, nickname).forEach { body.addView(it) }; body.addView(text("Im Sitzplan erscheint der Spitzname oder, wenn das Feld leer ist, der Vorname. Die Klassenliste verwendet weiterhin Vor- und Nachnamen.", 13f, muted)); val dialog = show("Schüler bearbeiten", body)
        body.addView(button("Speichern", true) {
            require(first.text.isNotBlank() && last.text.isNotBlank()) { "Bitte Vorname und Nachname getrennt eingeben." }
            if (mutate { s -> val cc = s.course(c.id); val st = studentId?.let { cc.student(it) } ?: Student().also { cc.students.add(it) }; st.first = first.text.toString().trim(); st.last = last.text.toString().trim(); st.full = ""; st.nickname = nickname.text.toString().trim() }) dialog.dismiss()
        })
        if (student != null) body.addView(button(if (student.archived) "Wieder aktivieren" else "Schüler archivieren") {
            confirm("Schülerstatus ändern", "Vorhandene Notizen und Noten bleiben erhalten. Bei Archivierung werden die Plätze in allen Sitzplänen freigegeben.") {
                if (mutate { s -> s.course(c.id).setStudentArchived(studentId!!, !student.archived) }) dialog.dismiss()
            }
        })
    }
    private fun bulkStudents() {
        val body = content(); body.addView(text("Pro Zeile: Nachname;Vorname, ohne Überschrift. Zwei aus einer Tabelle kopierte Spalten mit Tabulator werden ebenfalls unterstützt. Vor der Übernahme wird eine Vorschau angezeigt.", 14f, muted))
        val names = field("Mustermann;Anna\nBeispiel;Ben", multi = true); body.addView(names); val dialog = show("Namen eingeben", body)
        body.addView(button("Vorschau", true) { val list = Csv.students(Csv.parse(names.text.toString()), firstColumn = 1, lastColumn = 0, hasHeader = false); previewStudents(list); dialog.dismiss() })
    }
    private fun previewStudents(incoming: List<Student>) {
        val c = course() ?: return; val body = content(); body.addView(text("Wähle für jede Zeile ausdrücklich, ob ein neuer Schüler angelegt, eine bestehende Person aktualisiert oder die Zeile ausgelassen wird. Gleiche Namen bleiben zulässig.", 14f, muted))
        val existing = c.students.sortedBy { it.sortName() }; val controls = mutableListOf<Pair<Student, Spinner>>()
        incoming.forEach { st ->
            body.addView(text(st.name(), 16f, ink, true))
            val options = listOf("Als neuen Schüler anlegen", "Nicht übernehmen") + existing.map { "Zuordnen: ${it.name()} · ${it.id.take(6)}" }
            val spinner = Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, options) }
            val matches = existing.filter { (st.externalId.isNotBlank() && it.externalId == st.externalId) || it.name().equals(st.name(), true) }
            if (matches.isNotEmpty() || incoming.count { it.name().equals(st.name(), true) } > 1) { body.addView(text("Mögliche Dublette – Zuordnung prüfen", 13f, Color.rgb(153, 87, 19))); spinner.setSelection(1) }
            controls.add(st to spinner); body.addView(spinner)
        }
        val dialog = show("Importvorschau: ${incoming.size} Namen", body)
        body.addView(button("Auswahl verbindlich übernehmen", true) {
            val selectedIds = controls.mapNotNull { (_, spinner) -> existing.getOrNull(spinner.selectedItemPosition - 2)?.id }; require(selectedIds.distinct().size == selectedIds.size) { "Eine bestehende Person wurde mehreren Importzeilen zugeordnet." }
            if (mutate { s -> val cc = s.course(c.id); controls.forEach { (st, spinner) -> when (val p = spinner.selectedItemPosition) { 0 -> cc.students.add(st.copy(id = uid())); 1 -> Unit; else -> cc.student(existing[p - 2].id).apply { first = st.first; last = st.last; full = ""; if (st.externalId.isNotBlank()) externalId = st.externalId } } } }) dialog.dismiss()
        })
    }
    private fun csvMapping(bytes: ByteArray) {
        val charsetChoice = content(); charsetChoice.addView(text("UTF-8 ist der Standard. Falls Umlaute falsch erscheinen, wähle Windows-1252.", 14f, muted))
        val picker = Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, listOf("UTF-8", "Windows-1252")) }; charsetChoice.addView(picker)
        val firstDialog = show("CSV-Zeichenkodierung", charsetChoice)
        charsetChoice.addView(button("Spalten zuordnen", true) {
            val charset = if (picker.selectedItemPosition == 0) StandardCharsets.UTF_8 else java.nio.charset.Charset.forName("windows-1252")
            val input = charset.newDecoder().onMalformedInput(CodingErrorAction.REPORT).decode(java.nio.ByteBuffer.wrap(bytes)).toString()
            val preview = Csv.parse(input); val body = content(); val hasHeader = CheckBox(this).apply { text = "Erste Zeile ist eine Überschrift"; isChecked = true }; body.addView(hasHeader)
            val choices = listOf("Nicht verwenden") + preview.headers.mapIndexed { i, h -> "${i + 1}: $h" }
            fun mapping(label: String, patterns: List<String>): Spinner { body.addView(text(label)); return Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, choices); val i = preview.headers.indexOfFirst { h -> patterns.any { h.lowercase(Locale.GERMANY).replace(" ", "").contains(it) } }; setSelection(if (i < 0) 0 else i + 1); body.addView(this) } }
            body.addView(text("Erforderlich sind zwei getrennte Spalten: Nachname und Vorname. Die Reihenfolge ist frei wählbar. Eine gemeinsame Namensspalte reicht nicht aus.", 14f, muted))
            val last = mapping("Nachname (Pflichtspalte)", listOf("nachname", "lastname")); val first = mapping("Vorname (Pflichtspalte)", listOf("vorname", "firstname")); val ext = mapping("Externe ID (optional)", listOf("schülerid", "schuelerid", "studentid"))
            body.addView(text("Vorschau der ersten Zeilen:\n" + (listOf(preview.headers) + preview.rows.take(4)).joinToString("\n") { it.joinToString(" | ") }, 13f, muted))
            val dialog = show("CSV-Spalten zuordnen", body); firstDialog.dismiss()
            body.addView(button("Namen prüfen", true) {
                previewStudents(Csv.students(preview, firstColumn = first.selectedItemPosition - 1, lastColumn = last.selectedItemPosition - 1, externalColumn = ext.selectedItemPosition - 1, hasHeader = hasHeader.isChecked)); dialog.dismiss()
            })
        })
    }

    private fun gridDialog() {
        val c = course() ?: return; val body = content(); val cols = field("Rasterspalten (1–60)", c.gridColumns.toString()); val rows = field("Rasterzeilen (1–60)", c.gridRows.toString()); val across = field("Sitze pro Reihe bei automatischer Verteilung", "6")
        val dual = CheckBox(this).apply { text = "Computerraum: zwei Sitzplätze pro Schüler"; isChecked = c.dualSeats }; body.addView(dual)
        body.addView(text("Gilt nur für den ausgewählten Plan „${c.currentSeatPlan().name}“. Bei aktivierter Option bleibt ein Schüler bis zur zweiten Zuordnung auswählbar. Alle Pläne verwenden gemeinsame Notizen und Noten. Zum Ausschalten zuerst zweite Zuordnungen freigeben.", 14f, muted))
        body.addView(text("1 · Raumgröße festlegen", 16f, ink, true))
        body.addView(text("Rasterspalten sind die Breite, Rasterzeilen die Höhe des Karorasters. Ein Feld kann einen Sitzplatz aufnehmen; freie Felder bleiben als Gänge oder Abstand leer. Die Zahlen sind keine Schülerzahlen. Ein größeres Raster erzeugt noch keine Sitzplätze.", 14f, muted))
        body.addView(text("Rasterspalten · Breite", 13f, ink, true)); cols.inputType = InputType.TYPE_CLASS_NUMBER; body.addView(cols)
        body.addView(text("Rasterzeilen · Höhe", 13f, ink, true)); rows.inputType = InputType.TYPE_CLASS_NUMBER; body.addView(rows)
        body.addView(text("„Sitzplan-Einstellungen speichern“ übernimmt Rastergröße und Computerraum-Option. Bestehende Plätze bleiben an ihrer Position. Zum Verkleinern müssen alle Plätze in das neue Raster passen.", 13f, muted))
        val dialog = show("Sitzplan-Einstellungen und Raster", body)
        body.addView(button("Sitzplan-Einstellungen speichern", true) { val x = cols.text.toString().toInt(); val y = rows.text.toString().toInt(); require(x in 1..60 && y in 1..60) { "Bitte 1 bis 60 Rasterspalten und Rasterzeilen wählen." }; require(c.seats.all { it.x < x && it.y < y }) { "Vorhandene Plätze liegen außerhalb. Verschiebe oder entferne sie zuerst." }; if (mutate(resetFit = true) { it.course(c.id).apply { setDualSeatMode(dual.isChecked); gridColumns = x; gridRows = y } }) dialog.dismiss() })
        body.addView(text("2 · Automatisch neu verteilen", 16f, ink, true))
        body.addView(text("Belegte Sitzplätze pro Reihe", 13f, ink, true)); across.inputType = InputType.TYPE_CLASS_NUMBER; body.addView(across)
        body.addView(text("„Sitze pro Reihe“ wird nur für die automatische Neuverteilung verwendet. Beispiel: 30 Schüler und 6 Sitze pro Reihe ergeben 5 belegte Reihen. Das automatisch erzeugte Raster hat mindestens 8 Spalten und 6 Zeilen; deshalb können zusätzliche leere Randfelder sichtbar sein. Im Computerraum entstehen 60 Plätze in zwei Gruppen, bei 6 pro Reihe also 10 Reihen. Die App berechnet dafür ein ausreichend großes Raster neu; die oben eingetragene Rastergröße wird dafür nicht verwendet. Erst nach Bestätigung werden bisherige Plätze und Zuordnungen ersetzt. Notizen und Noten bleiben erhalten. Danach lassen sich die Plätze einzeln verschieben.", 14f, muted))
        body.addView(button("Alle aktiven Schüler in Reihen verteilen") {
            val width = across.text.toString().toInt(); require(width in 1..60) { "Bitte 1 bis 60 Sitze pro Reihe wählen." }; val twoSeats = dual.isChecked
            confirm("Sitzplan neu verteilen?", "Die bisherigen Sitzpositionen werden ersetzt. Jeder aktive Schüler erhält ${if (twoSeats) "zwei Plätze in zwei aufeinanderfolgenden Gruppen" else "einen Platz; vorhandene zweite Zuordnungen entfallen"}. Bewertungen bleiben erhalten.") { if (mutate(resetFit = true) { it.course(c.id).arrangeSeats(width, twoSeats) }) dialog.dismiss() }
        })
    }
    private fun seatDialog(seatId: String) {
        val c = course() ?: return; val seat = c.seats.first { it.id == seatId }; val body = content()
        body.addView(text("Zuordnung: ${seat.studentId?.let { seatLabel(c, c.student(it)) } ?: "frei"}. " + if (c.dualSeats) "Je Schüler sind bis zu zwei Plätze möglich. Die erste Zuordnung bleibt beim Hinzufügen der zweiten erhalten." else "Bereits platzierte Namen werden mit dem gewählten Platz getauscht.", 14f, muted))
        val students = c.selectableStudents(seatId); val select = Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, listOf("Freier Platz") + students.map { seatLabel(c, it) + if (c.dualSeats) " · ${c.assignedSeatCount(it.id)}/${c.seatLimit()} Plätze" else "" }); setSelection(students.indexOfFirst { it.id == seat.studentId } + 1) }; body.addView(select)
        val dialog = show("Sitzplatz · ${seat.x + 1}/${seat.y + 1}", body)
        body.addView(button(if (c.dualSeats) "Zuordnen" else "Zuordnen / Tauschen", true) { if (mutate { it.course(c.id).assignSeat(seatId, students.getOrNull(select.selectedItemPosition - 1)?.id) }) dialog.dismiss() })
        body.addView(button("Sitzplatz entfernen") { if (mutate(resetFit = true) { it.course(c.id).seats.removeAll { seat -> seat.id == seatId } }) dialog.dismiss() })
    }

    private fun studentActions(studentId: String, forcedDate: String? = null, forceSuggestions: Boolean = false) {
        val c = course() ?: return; val student = c.student(studentId); val opts = state().settings; val round = c.openRound(studentId); val notes = round?.let { c.roundNotes(it.id) }.orEmpty()
        var entryDate = forcedDate ?: targetDate
        var updateSickness: () -> Unit = {}
        val body = content(); body.addView(entryDateButton(entryDate) { entryDate = it; updateSickness() })
        body.addView(text(if (round != null) "Aktueller Durchgang: ${notes.joinToString(" ") { it.symbol }.ifBlank { "noch keine Notizen" }}" else if (c.studentGrades(studentId).isEmpty()) "Erster Durchgang" else "Durchgang abgeschlossen", 16f, ink))
        val actionRow = row(); body.addView(actionRow)
        val dialog = show(seatLabel(c, student), body)
        listOf("+", "o", "−").forEach { symbol -> actionRow.add(button(symbol, true) {
            val date = entryDate
            val success = mutate(undo = true) { s -> val cc = s.course(c.id); cc.addNote(studentId, lessonFor(cc, date).id, symbol) }
            if (success) { dialog.dismiss(); if (state().settings.autoSuggest && suggestion(course()!!, studentId, state().settings).isNotEmpty()) studentActions(studentId, entryDate, true) }
        }, 1f) }
        body.addView(button("Note direkt eingeben") { gradePicker(studentId, entryDate, direct = true, onSaved = { dialog.dismiss() }) })
        val sickBox = column(); body.addView(sickBox)
        updateSickness = { sickBox.removeAllViews(); sicknessControls(sickBox, studentId, entryDate) { dialog.dismiss(); studentActions(studentId, entryDate) } }; updateSickness()
        if (round == null && c.studentGrades(studentId).isNotEmpty()) { actionRow.visibility = View.GONE; body.addView(button("Weiterer Durchgang", true) { if (mutate { it.course(c.id).startRound(studentId) }) { dialog.dismiss(); studentActions(studentId, entryDate) } }) }
        if (round != null || c.studentGrades(studentId).isEmpty()) body.addView(button("Notiz mit Anmerkung") {
            newObservationDialog(studentId, entryDate, false) {
                dialog.dismiss(); if (state().settings.autoSuggest && suggestion(course()!!, studentId, state().settings).isNotEmpty()) studentActions(studentId, entryDate, true)
            }
        })
        val proposals = suggestion(c, studentId, opts)
        if (proposals.isNotEmpty() && (forceSuggestions || opts.reopenSuggest)) {
            body.addView(text("Vorschlag aus den letzten drei Notizen", 13f, muted)); val choices = row()
            proposals.forEach { value -> choices.add(button(opts.codes[value - 1] + "?", true) { if (mutate(undo = true) { s -> val cc = s.course(c.id); cc.addGrade(studentId, lessonFor(cc, entryDate).id, value) }) dialog.dismiss() }, 1f) }; body.addView(choices)
        } else if (opts.suggestions && notes.size >= 3) body.addView(button("Vorschlag anzeigen") { dialog.dismiss(); if (proposals.isEmpty()) error("Für die letzten drei Notizen ist kein Vorschlag hinterlegt.") else studentActions(studentId, entryDate, true) })
        if (notes.size >= 2) body.addView(button("Andere Note eingeben") { gradePicker(studentId, entryDate, onSaved = { dialog.dismiss() }) })
        val allNotes = c.studentRounds(studentId).flatMap { c.roundNotes(it.id) }
        allNotes.maxByOrNull { it.sequence }?.let { latest -> body.addView(button("Letzte Notiz ergänzen") { editObservationDialog(studentId, latest.id, false) { dialog.dismiss(); studentActions(studentId, entryDate) } }) }
        allNotes.filter { it.comment.isNotBlank() }.takeLast(3).forEach { note -> body.addView(text("${fmt(c.lesson(note.lessonId).date)} · ${note.symbol} · ${note.comment.take(160)}${if (note.comment.length > 160) " …" else ""}", 13f, muted)) }
        body.addView(button("Spitznamen bearbeiten") { dialog.dismiss(); nicknameDialog(studentId) })
        body.addView(button("Vollständiger Verlauf / Korrektur") { history(studentId) })
    }
    private fun sicknessControls(body: LinearLayout, studentId: String, date: String?, onSaved: () -> Unit) {
        val c = course() ?: return; val sick = c.isSick(studentId, date)
        val label = when(c.sicknessState(studentId, date)) { SicknessState.CURRENT -> "Für diesen Termin krank"; SicknessState.PREVIOUS -> "Im vorherigen Unterrichtstermin krank"; else -> "Für diesen Termin nicht krank markiert" }
        body.addView(text("$label · Kranktermine bisher: ${c.sicknessCount(studentId, date)}", 13f, accent))
        body.addView(button(if (sick) "Krankmeldung für diesen Termin entfernen" else "Für diesen Termin krank markieren") {
            if (mutate(undo = true) { s -> val cc = s.course(c.id); cc.setSick(studentId, lessonFor(cc, date).id, !sick) }) onSaved()
        })
    }
    private fun commentField(value: String = ""): EditText = field("Anmerkung (optional, bis 2000 Zeichen)", value, multi = true).apply { filters = arrayOf(android.text.InputFilter.LengthFilter(2000)) }
    private fun entryDateButton(initial: String?, onSelected: (String) -> Unit): Button {
        var selected = initial; lateinit var control: Button
        control = button("Datum: ${selected?.let { fmt(it) } ?: "wählen"}") { datePicker(selected ?: LocalDate.now().toString()) { selected = it; control.text = "Datum: ${fmt(it)}"; onSelected(it) } }
        return control
    }
    private fun newObservationDialog(studentId: String, date: String?, numeric: Boolean, onSaved: () -> Unit) {
        val c = course() ?: return; val body = content()
        body.addView(text(if (numeric) c.student(studentId).name() else seatLabel(c, c.student(studentId)), 17f, ink, true))
        var entryDate = date; body.addView(entryDateButton(entryDate) { entryDate = it })
        val symbols = listOf("+", "o", "−")
        val symbol = Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, listOf("+  Positiv", "o  Neutral", "−  Negativ")) }; body.addView(symbol)
        val comment = commentField(); body.addView(comment)
        body.addView(text("Zum Beispiel: Ansatz fehlte, Fachbegriff verwechselt oder Hilfe beim nächsten Mal. Die Anmerkung gehört nur zu dieser Notiz.", 13f, muted))
        val dialog = show("Notiz mit Anmerkung", body)
        body.addView(button("Notiz speichern", true) { if (mutate(undo = true) { s -> val cc = s.course(c.id); cc.addNote(studentId, lessonFor(cc, entryDate).id, symbols[symbol.selectedItemPosition], comment.text.toString()) }) { dialog.dismiss(); onSaved() } })
    }
    private fun editObservationDialog(studentId: String, noteId: String, numeric: Boolean, onSaved: () -> Unit) {
        val c = course() ?: return; val note = c.notes.first { it.id == noteId }; val body = content()
        body.addView(text("${if (numeric) c.student(studentId).name() else seatLabel(c, c.student(studentId))} · ${fmt(c.lesson(note.lessonId).date)} · ${note.symbol}", 16f, ink, true))
        var entryDate = c.lesson(note.lessonId).date; body.addView(entryDateButton(entryDate) { entryDate = it })
        val comment = commentField(note.comment); body.addView(comment)
        body.addView(text("Ein leeres Feld entfernt nur die Anmerkung. Eine reine Textänderung verändert weder Symbol, Note noch Übertragungs- oder Mitteilungsstatus.", 13f, muted))
        val dialog = show("Notiz korrigieren", body)
        body.addView(button("Anmerkung und Datum speichern", true) { if (mutate(undo = true) { it.course(c.id).apply { setNoteComment(noteId, comment.text.toString()); moveNoteDate(noteId, entryDate) } }) { dialog.dismiss(); onSaved() } })
        body.addView(text("Symbol ändern und Anmerkung übernehmen", 13f, muted)); val symbols = row(); body.addView(symbols)
        listOf("+", "o", "−").forEach { value -> symbols.add(button(value) { if (mutate(undo = true) { s -> val cc = s.course(c.id); if (cc.notes.first { it.id == noteId }.symbol != value) cc.editNote(noteId, value); cc.setNoteComment(noteId, comment.text.toString()); cc.moveNoteDate(noteId, entryDate) }) { dialog.dismiss(); onSaved() } }, 1f) }
        body.addView(button("Notiz löschen") { confirm("Notiz löschen?", "Die Notiz und ihre Anmerkung werden entfernt. Eine vorhandene Note wird dadurch nicht automatisch geändert.") { if (mutate(undo = true) { it.course(c.id).removeNote(noteId) }) { dialog.dismiss(); onSaved() } } })
    }
    private fun nicknameDialog(studentId: String) {
        val c = course() ?: return; val student = c.student(studentId); val body = content()
        body.addView(text("Vorname: ${student.first.ifBlank { "bitte unter Namen & Import ergänzen" }}\nEin leerer Spitzname stellt die Anzeige des Vornamens wieder her.", 14f, muted))
        val nickname = field("Spitzname (optional)", student.nickname); body.addView(nickname); val dialog = show("Spitzname im Sitzplan", body)
        body.addView(button("Spitznamen speichern", true) { if (mutate { it.course(c.id).student(studentId).nickname = nickname.text.toString().trim() }) dialog.dismiss() })
    }
    private fun gradePicker(studentId: String, date: String?, gradeId: String? = null, numeric: Boolean = false, direct: Boolean = false, onSaved: () -> Unit = {}) {
        val c = course() ?: return; val body = content(); var entryDate = gradeId?.let { id -> c.lesson(c.grades.first { it.id == id }.lessonId).date } ?: date
        body.addView(entryDateButton(entryDate) { entryDate = it }); body.addView(text(if (numeric) "Note wählen" else "Notenbuchstabe wählen", 16f, muted))
        if (direct) body.addView(text("Die Note kann ohne Symbolnotizen vergeben werden. Ein offener Durchgang wird abgeschlossen; sonst entsteht beim Speichern ein neuer. Es werden keine Symbolnotizen ergänzt.", 13f, muted))
        val choices = row(); body.addView(choices); val dialog = show(if (gradeId == null) "Note eingeben" else "Note korrigieren", body)
        for (value in 1..6) choices.add(button(if (numeric) value.toString() else state().settings.codes[value - 1], true) {
            if (mutate(undo = true) { s -> val cc = s.course(c.id); if (gradeId == null) { if (direct) cc.addDirectGrade(studentId, lessonFor(cc, entryDate).id, value) else cc.addGrade(studentId, lessonFor(cc, entryDate).id, value) } else { cc.editGrade(gradeId, value); cc.moveGradeDate(gradeId, entryDate ?: kotlin.error("Bitte ein Datum wählen.")) } }) { dialog.dismiss(); onSaved() }
        }, 1f)
    }

    private fun table(c: Course): View {
        val outer = column().apply { setPadding(dp(16), dp(8), dp(16), dp(8)) }
        outer.addView(button("Als Abhakliste kopieren") { checklistNameDialog() })
        val filters = row(); filters.addView(text("Zeitraum", 13f, muted))
        val months = listOf("Alle Termine") + c.lessons.map { it.date.take(7) }.distinct().sorted()
        if (monthFilter !in months) monthFilter = months.lastOrNull() ?: "Alle Termine"
        val spinner = Spinner(this).apply { adapter = ArrayAdapter(this@MainActivity, android.R.layout.simple_spinner_dropdown_item, months); setSelection(months.indexOf(monthFilter)) }
        var ready = false; spinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener { override fun onNothingSelected(parent: AdapterView<*>?) {} override fun onItemSelected(parent: AdapterView<*>?, v: View?, position: Int, id: Long) { if (ready && months[position] != monthFilter) { monthFilter = months[position]; render() }; ready = true } }; filters.addView(spinner)
        filters.add(button("Zum Eintragsmonat") { monthFilter = targetDate?.take(7) ?: "Alle Termine"; render() }); outer.addView(filters)
        outer.addView(text("Notenfeld antippen: gelb = noch nicht mitgeteilt · grün = mitgeteilt", 12f, muted))
        val lessons = c.lessons.filter { monthFilter == "Alle Termine" || it.date.startsWith(monthFilter) }.sortedBy { it.date }
        val nameWidth = minOf(dp(245), (resources.configuration.screenWidthDp * .36f * resources.displayMetrics.density).toInt()).coerceAtLeast(dp(145))
        val columnWidth = dp(148)
        val verticalContent = row().apply { gravity = Gravity.TOP }
        val fixed = column().apply { tag = "table_names" }; val cells = column().apply { minimumWidth = lessons.size * columnWidth; tag = "table_cells" }
        fun fixedCell(label: String, header: Boolean = false, action: (() -> Unit)? = null): View {
            val view = if (action == null) text(label, 13f, if (header) Color.WHITE else ink, header).apply { gravity = Gravity.CENTER_VERTICAL } else button(label, false, action)
            view.setPadding(dp(10), dp(4), dp(10), dp(4)); view.setBackgroundColor(if (header) green else Color.rgb(241, 245, 249)); (view as TextView).setTextColor(if (header) Color.WHITE else ink); return view
        }
        val dateHeader = row().apply { tag = "table_dates" }
        lessons.forEach { lesson -> dateHeader.addView(fixedCell(fmt(lesson.date), true) { chooseLessonActions(lesson.id) }, LinearLayout.LayoutParams(columnWidth, dp(64))) }
        val headerScroll = LinkedHorizontalScrollView(this).apply { tag = "table_header_scroll"; isHorizontalScrollBarEnabled = false; addView(dateHeader) }
        val entriesScroll = LinkedHorizontalScrollView(this).apply { tag = "table_entries_scroll"; isHorizontalScrollBarEnabled = true; isFillViewport = true; addView(cells) }
        headerScroll.partner = entriesScroll; entriesScroll.partner = headerScroll
        val headerRow = row().apply { tag = "table_fixed_header" }
        headerRow.addView(fixedCell("Nr.  Name / Übertragung", true), LinearLayout.LayoutParams(nameWidth, dp(64)))
        headerRow.addView(headerScroll, LinearLayout.LayoutParams(0, dp(64), 1f)); outer.addView(headerRow)
        c.activeStudents().forEachIndexed { index, student ->
            val studentGrades = c.studentGrades(student.id)
            val maxGrades = lessons.maxOfOrNull { lesson -> studentGrades.count { it.lessonId == lesson.id } } ?: 0
            val hasSickness = c.sickness.any { it.studentId == student.id && lessons.any { lesson -> lesson.id == it.lessonId } }
            val rowHeight = maxOf(88, 32 + (if (hasSickness) 18 else 0) + maxGrades * 60)
            val sickCount = c.sicknessCount(student.id)
            val idBox = column(); val label = text("${index + 1}. ${student.name()}${if (sickCount > 0) " · ${sickCount}k" else ""}", 13f, ink, true); label.setOnClickListener { history(student.id, true) }; idBox.addView(label)
            val open = c.studentGrades(student.id).filterNot { it.transferred() }
            idBox.addView(button(if (open.isEmpty()) "✓ Alle übertragen" else "${open.size} offen – übertragen", open.isNotEmpty()) {
                if (open.isNotEmpty()) mutate(undo = true) { s -> s.course(c.id).studentGrades(student.id).filterNot { it.transferred() }.forEach { it.transferredVersion = it.version; it.transferredAt = now() } } else history(student.id, true)
            }, LinearLayout.LayoutParams(-1, dp(45)))
            idBox.setPadding(dp(6), 0, dp(6), 0); idBox.setBackgroundColor(if (index % 2 == 0) Color.rgb(241, 245, 249) else Color.WHITE); fixed.addView(idBox, LinearLayout.LayoutParams(nameWidth, dp(rowHeight)))
            val row = row()
            lessons.forEach { lesson ->
                val rounds = c.studentRounds(student.id).map { it.id }.toSet(); val notes = c.notes.filter { it.roundId in rounds && it.lessonId == lesson.id }.sortedBy { it.sequence }; val grades = c.studentGrades(student.id).filter { it.lessonId == lesson.id }
                val cell = column().apply { setPadding(dp(4), 0, dp(4), 0); setBackgroundColor(if (lesson.date == targetDate) Color.rgb(230, 245, 241) else if (index % 2 == 0) Color.WHITE else Color.rgb(248, 250, 252)); setOnClickListener { tableCell(student.id, lesson.id) } }
                cell.addView(text(notes.joinToString(" ") { it.symbol + if (it.comment.isNotBlank()) "✎" else "" }.ifBlank { "·" }, 14f, ink).apply { gravity = Gravity.CENTER; setSingleLine(true); contentDescription = notes.joinToString("; ") { it.symbol + if (it.comment.isNotBlank()) ": ${it.comment}" else "" }; setOnClickListener { tableCell(student.id, lesson.id) } }, LinearLayout.LayoutParams(-1, dp(30)))
                if (hasSickness) cell.addView(text(if (c.isSick(student.id, lesson.date)) "K · krank" else "", 11f, accent, true).apply { gravity = Gravity.CENTER; setPadding(0, 0, 0, 0) }, LinearLayout.LayoutParams(-1, dp(18)))
                grades.forEach { grade ->
                    val badge = text("Note ${grade.value}\n${if (grade.communicated()) "mitgeteilt" else "nicht mitgeteilt"}\n${if (grade.transferred()) "✓ Schulsystem" else "○ Schulsystem offen"}", 11f, ink, true).apply {
                        gravity = Gravity.CENTER; background = bg(if (grade.communicated()) Color.rgb(192, 228, 204) else Color.rgb(255, 227, 153), 7)
                        contentDescription = "Note ${grade.value}, ${if (grade.communicated()) "mitgeteilt" else "noch nicht mitgeteilt"}. Antippen ändert den Mitteilungsstatus."
                        setOnClickListener { mutate(undo = true) { it.course(c.id).grades.first { it.id == grade.id }.toggleCommunicated() } }
                        setOnLongClickListener { history(student.id, true, lesson.id); true }
                    }
                    cell.addView(badge, LinearLayout.LayoutParams(-1, dp(56)).apply { setMargins(0, 0, 0, dp(4)) })
                }
                cell.background = GradientDrawable().apply { shape = GradientDrawable.RECTANGLE; setColor(if (lesson.date == targetDate) Color.rgb(230, 245, 241) else if (index % 2 == 0) Color.WHITE else Color.rgb(248, 250, 252)); setStroke(dp(1), line) }
                row.addView(cell, LinearLayout.LayoutParams(columnWidth, dp(rowHeight)))
            }; cells.addView(row)
        }
        verticalContent.addView(fixed); verticalContent.addView(entriesScroll, LinearLayout.LayoutParams(0, -2, 1f))
        outer.addView(ScrollView(this).apply { tag = "table_vertical_scroll"; addView(verticalContent) }, LinearLayout.LayoutParams(-1, 0, 1f)); return outer
    }
    private fun tableCell(studentId: String, lessonId: String) {
        val c = course() ?: return; val body = content(); val date = c.lesson(lessonId).date
        body.addView(text("${c.student(studentId).name()} · ${fmt(date)}", 17f, ink, true)); val dialog = show("Tabelleneintrag", body)
        sicknessControls(body, studentId, date) { dialog.dismiss(); tableCell(studentId, lessonId) }
        val round = c.openRound(studentId)
        if (round != null || c.studentGrades(studentId).isEmpty()) {
            val actions = row(); listOf("+", "o", "−").forEach { symbol -> actions.add(button(symbol, true) { if (mutate(undo = true) { it.course(c.id).addNote(studentId, lessonId, symbol) }) { dialog.dismiss(); tableCell(studentId, lessonId) } }, 1f) }; body.addView(actions)
            body.addView(text("Neue Notizen werden dem offenen Durchgang zugeordnet.", 12f, muted))
            body.addView(button("Notiz mit Anmerkung") { newObservationDialog(studentId, date, true) { dialog.dismiss(); tableCell(studentId, lessonId) } })
            if (round != null && c.roundNotes(round.id).size >= 2) body.addView(button("Note eintragen", true) { gradePicker(studentId, date, numeric = true, onSaved = { dialog.dismiss() }) })
        } else body.addView(button("Weiteren Durchgang beginnen", true) { if (mutate { it.course(c.id).startRound(studentId) }) { dialog.dismiss(); tableCell(studentId, lessonId) } })
        body.addView(button("Notiz einem bestimmten Durchgang zuordnen") { selectRoundForNote(studentId, lessonId) })
        body.addView(button("Note direkt eintragen") { gradePicker(studentId, date, numeric = true, direct = true, onSaved = { dialog.dismiss() }) })
        val studentRounds = c.studentRounds(studentId).map { it.id }.toSet()
        c.notes.filter { it.roundId in studentRounds && it.lessonId == lessonId }.sortedBy { it.sequence }.forEachIndexed { index, note ->
            body.addView(button("Notiz ${index + 1}: ${note.symbol} · Anmerkung bearbeiten") { editObservationDialog(studentId, note.id, true) { dialog.dismiss(); tableCell(studentId, lessonId) } })
            if (note.comment.isNotBlank()) body.addView(text(note.comment, 14f, muted))
        }
        body.addView(button("Einträge und Noten korrigieren") { history(studentId, true, lessonId) })
    }
    private fun selectRoundForNote(studentId: String, lessonId: String) {
        val c = course() ?: return; val body = content()
        c.studentRounds(studentId).forEachIndexed { i, round ->
            body.addView(text("Durchgang ${i + 1}${if (c.grade(round) == null) " · offen" else " · abgeschlossen, Änderung zur Prüfung"}", 15f, ink, true)); val line = row()
            listOf("+", "o", "−").forEach { symbol -> line.add(button(symbol) { mutate(undo = true) { s -> val cc = s.course(c.id); cc.notes.add(Observation(roundId = round.id, lessonId = lessonId, symbol = symbol, sequence = (cc.notes.maxOfOrNull { it.sequence } ?: 0) + 1)); if (cc.grade(cc.rounds.first { it.id == round.id }) != null) cc.rounds.first { it.id == round.id }.review = true } }, 1f) }; body.addView(line)
        }; show("Durchgang ausdrücklich auswählen", body)
    }
    private fun history(studentId: String, numeric: Boolean = page == "table", lessonId: String? = null) {
        val c = course() ?: return; val body = content(); val dialog = show("Verlauf · ${if (numeric) c.student(studentId).name() else seatLabel(c, c.student(studentId))}", body)
        body.addView(text("Kranktermine insgesamt: ${c.sicknessCount(studentId)}", 14f, accent, true))
        c.sickness.filter { it.studentId == studentId && (lessonId == null || it.lessonId == lessonId) }.sortedBy { c.lesson(it.lessonId).date }.forEach { sick ->
            body.addView(button("${fmt(c.lesson(sick.lessonId).date)} · Krankmeldung entfernen") { if (mutate(undo = true) { it.course(c.id).setSick(studentId, sick.lessonId, false) }) { dialog.dismiss(); history(studentId, numeric, lessonId) } })
        }
        c.studentRounds(studentId).forEachIndexed { i, round ->
            body.addView(text("Durchgang ${i + 1}${if (round.review) " · Änderungen prüfen" else ""}", 17f, ink, true))
            c.roundNotes(round.id).filter { lessonId == null || it.lessonId == lessonId }.forEach { note ->
                body.addView(button("${fmt(c.lesson(note.lessonId).date)}  ${note.symbol}  · korrigieren") {
                    editObservationDialog(studentId, note.id, numeric) { dialog.dismiss(); history(studentId, numeric, lessonId) }
                })
                if (note.comment.isNotBlank()) body.addView(text("Anmerkung: ${note.comment}", 14f, muted))
            }
            c.grade(round)?.let { grade ->
                val label = if (numeric) grade.value.toString() else state().settings.codes[grade.value - 1]
                body.addView(text("${fmt(c.lesson(grade.lessonId).date)} · ${if (numeric) "Note" else "Buchstabe"} $label · ${if (grade.transferred()) "übertragen" else "Übertragung offen"}", 15f, accent, true))
                val line = row(); line.add(button("Note korrigieren") { gradePicker(studentId, null, grade.id, numeric) { dialog.dismiss(); history(studentId, numeric, lessonId) } })
                line.add(button(if (grade.transferred()) "Übertragung aufheben" else "Als übertragen markieren") { if (mutate(undo = true) { s -> s.course(c.id).grades.first { it.id == grade.id }.apply { transferredVersion = if (transferred()) 0 else version; transferredAt = if (transferredVersion == version) now() else null } }) { dialog.dismiss(); history(studentId, numeric, lessonId) } }); body.addView(line)
                body.addView(button(if (grade.communicated()) "Mitgeteilt ✓ – Markierung aufheben" else "Noch nicht mitgeteilt – als mitgeteilt markieren") { if (mutate(undo = true) { it.course(c.id).grades.first { it.id == grade.id }.toggleCommunicated() }) { dialog.dismiss(); history(studentId, numeric, lessonId) } })
                body.addView(button("Note entfernen / Durchgang wieder öffnen") { confirm("Note entfernen?", "Der ursprüngliche Durchgang wird wieder geöffnet. Bei Notizen in einem weiteren offenen Durchgang ist dies gesperrt; dann bitte die Note korrigieren.") { if (mutate(undo = true) { it.course(c.id).deleteGrade(grade.id) }) { dialog.dismiss(); history(studentId, numeric, lessonId) } } })
            }
            if (round.review) body.addView(button("Änderungen geprüft") { if (mutate { it.course(c.id).rounds.first { r -> r.id == round.id }.review = false }) { dialog.dismiss(); history(studentId, numeric, lessonId) } })
        }
        if (c.studentRounds(studentId).isEmpty() && c.sickness.none { it.studentId == studentId }) body.addView(text("Noch keine Einträge.", 15f, muted))
    }

    private fun chooseDate() {
        val c = course() ?: return; val body = content(); val dialog = show("Eintragsdatum", body)
        body.addView(button("Heute / letzter Unterrichtstag", true) { resetDate(); dialog.dismiss(); render() })
        body.addView(button("Datum wählen / Sondertermin anlegen") { datePicker(targetDate ?: LocalDate.now().toString()) { date ->
            fun choose() { targetDate = date; dayAtSelection = LocalDate.now(); dialog.dismiss(); render() }
            if (c.lessons.any { it.date == date }) choose() else confirm("Sondertermin anlegen?", "Eine zusätzliche Datumsspalte für ${fmt(date)} wird angelegt.") { if (mutate { it.course(c.id).ensureLesson(date) }) choose() }
        } })
        c.lessons.sortedByDescending { it.date }.forEach { lesson -> body.addView(button(fmt(lesson.date) + if (lesson.special) " · zusätzlich" else "") { targetDate = lesson.date; dayAtSelection = LocalDate.now(); dialog.dismiss(); render() }) }
    }
    private fun datePicker(initial: String, action: (String) -> Unit) {
        val d = LocalDate.parse(initial); val dialog = DatePickerDialog(this, { _, y, m, day -> safe { action(LocalDate.of(y, m + 1, day).toString()) } }, d.year, d.monthValue - 1, d.dayOfMonth); track(dialog); dialog.show()
    }
    private fun chooseLessonActions(lessonId: String) {
        val c = course() ?: return; val lesson = c.lesson(lessonId); val body = content(); val dialog = show("Datumsspalte ${fmt(lesson.date)}", body)
        body.addView(button("Als Eintragsdatum verwenden", true) { targetDate = lesson.date; dialog.dismiss(); render() })
        body.addView(button("Datum korrigieren; Einträge erhalten") { datePicker(lesson.date) { date -> confirm("Datum korrigieren?", "${fmt(lesson.date)} → ${fmt(date)}. Notizen und Noten bleiben erhalten. Eine vorhandene Zielspalte wird zusammengeführt.") {
            if (mutate { s -> s.course(c.id).remapDates(mapOf(lessonId to date)) }) { resetDate(); dialog.dismiss(); render() }
        } } })
        body.addView(button("Termin als unterrichtsfrei entfernen") { confirm("Termin entfernen?", "Nur eine leere Datumsspalte kann entfernt werden. Bereits vorhandene Einträge bleiben geschützt.") { if (mutate { s -> s.course(c.id).apply { require(!lessonUsed(lessonId)) { "Diese Spalte enthält Einträge und kann nicht gelöscht werden." }; lessons.removeAll { it.id == lessonId }; excludedDates.add(lesson.date) } }) { resetDate(); dialog.dismiss(); render() } } })
    }
    private fun timetableDialog() {
        val c = course() ?: return; val body = content(); body.addView(text("Schuljahr: ${fmt(c.start)} bis ${fmt(c.end)}. Pro Tag entsteht eine Datumsspalte, auch bei mehreren Stunden.", 14f, muted))
        val labels = listOf("Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"); val selected = c.schedules.lastOrNull()?.days.orEmpty()
        val checks = labels.mapIndexed { i, label -> CheckBox(this).apply { text = label; isChecked = i + 1 in selected; body.addView(this) } }
        fun days(): List<Int> = checks.mapIndexedNotNull { i, check -> if (check.isChecked) i + 1 else null }.also { require(it.isNotEmpty()) { "Bitte Unterrichtstage auswählen." } }
        val dialog = show("Unterrichtstage und Änderungen", body)
        if (c.schedules.isEmpty()) body.addView(button("Termine für das gesamte Schuljahr erstellen", true) { val days = days(); if (mutate { s -> s.course(c.id).apply { schedules.add(Schedule(from = start, until = end, days = days.toMutableList())); generatedDates(start, end, days).forEach { ensureLesson(it, false) } } }) { dialog.dismiss(); resetDate(); render() } })
        else {
            body.addView(button("Neuer Stundenplan – ab heute", true) { val days = days(); confirm("Stundenplan ab heute ändern?", "Vergangene Termine und alle bereits befüllten Spalten bleiben erhalten. Leere künftige Regeltermine werden angepasst.") { if (mutate { it.course(c.id).changeSchedule(days, LocalDate.now().toString()) }) { dialog.dismiss(); resetDate(); render() } } })
            body.addView(button("Eingabefehler – bisherige Datumszuordnung korrigieren") { correctionPreview(days()); dialog.dismiss() })
        }
        body.addView(button("Einzelnen Sondertermin anlegen") { datePicker(LocalDate.now().toString()) { date -> if (mutate { it.course(c.id).ensureLesson(date) }) { dialog.dismiss(); resetDate(); render() } } })
        body.addView(text("Freie Tage: Datumsspalte in der Klassenliste antippen und einen leeren Termin entfernen. Befüllte Spalten bleiben geschützt.", 12f, muted))
    }
    private fun correctionPreview(days: List<Int>) {
        val c = course() ?: return; val planned = c.lessons.filterNot { it.special }.sortedBy { it.date }; val dates = c.generatedDates(c.start, c.end, days); val body = content()
        body.addView(text("Prüfe jede Zuordnung. Die Vorschau ordnet bestehende Regeltermine der Reihe nach zu. Bei unterschiedlicher Terminanzahl oder einer mehrdeutigen Zuordnung kannst du jedes Zieldatum ändern. Überzählige alte Termine bleiben erhalten; neue Termine werden ergänzt. Keine Notiz oder Note wird entfernt.", 14f, muted))
        val mapping = planned.mapIndexed { i, lesson -> lesson.id to (dates.getOrNull(i) ?: lesson.date) }.toMap().toMutableMap()
        planned.forEach { lesson -> val button = button("${fmt(lesson.date)} → ${fmt(mapping.getValue(lesson.id))}${if (c.lessonUsed(lesson.id)) " · enthält Einträge" else ""}") {}; button.setOnClickListener { datePicker(mapping.getValue(lesson.id)) { date -> mapping[lesson.id] = date; button.text = "${fmt(lesson.date)} → ${fmt(date)}" } }; body.addView(button) }
        val accepted = CheckBox(this).apply { text = "Ich habe die Zuordnung geprüft. Bei gleichen Zieldaten werden Einträge zusammengeführt." }; body.addView(accepted); val dialog = show("Datumskorrektur: Vorschau", body)
        body.addView(button("Geprüfte Zuordnung speichern", true) { require(accepted.isChecked) { "Bitte die Zuordnung prüfen und bestätigen." }; if (mutate { it.course(c.id).correctDates(mapping, days) }) { dialog.dismiss(); resetDate(); render() } })
    }

    private fun settingsDialog() {
        val opts = state().settings; val body = content(); body.addView(text("Die Zahlen stehen hier für echte Noten. Im Sitzplan werden ausschließlich die zugeordneten Buchstaben angezeigt.", 14f, muted))
        if (course() != null) body.addView(button("Sitzplan-Einstellungen (aktuelle Klasse)") { gridDialog() })
        val codeInputs = opts.codes.mapIndexed { i, code -> val line = row(); line.addView(text("Note ${i + 1} →", 15f)); val input = field("Buchstabe", code); line.addView(input, LinearLayout.LayoutParams(dp(85), -2)); body.addView(line); input }
        val enabled = CheckBox(this).apply { text = "Notenvorschläge verwenden"; isChecked = opts.suggestions }; val auto = CheckBox(this).apply { text = "Nach neuer Notiz automatisch anzeigen"; isChecked = opts.autoSuggest }; val reopen = CheckBox(this).apply { text = "Beim erneuten Antippen wieder anzeigen"; isChecked = opts.reopenSuggest }; val remember = CheckBox(this).apply { text = "Letzte Zoomposition merken (statt Gesamtansicht)"; isChecked = opts.rememberZoom }
        listOf(enabled, auto, reopen, remember).forEach { body.addView(it) }
        body.addView(text("Das Passwort wird beim App-Start benötigt. Ruhemodus, Hintergrund und Inaktivität sperren die laufende Sitzung nicht. Mit „Sperren“ kannst du sie jederzeit selbst schließen.", 13f, muted))
        body.addView(text("Vorschlagsregeln: Die letzten drei Notizen, Reihenfolge egal. Je Feld keine, eine oder zwei Notenzahlen, zum Beispiel „1,2“.", 14f, muted))
        val rules = ruleLabels.map { (key, label) -> val line = row(); line.addView(text(label, 18f), LinearLayout.LayoutParams(dp(105), -2)); val input = field("kein Vorschlag", opts.rules[key].orEmpty().joinToString(",")); line.addView(input, LinearLayout.LayoutParams(dp(170), -2)); body.addView(line); key to input }.toMap()
        val dialog = show("Einstellungen", body)
        body.addView(button("Einstellungen speichern", true) {
            val codes = codeInputs.map { it.text.toString().trim().lowercase(Locale.ROOT) }.toMutableList(); require(codes.size == codes.distinct().size && codes.all { it.length == 1 && it[0] in 'a'..'z' && it != "o" }) { "Sechs verschiedene Buchstaben a–z verwenden; o ist für die neutrale Notiz reserviert." }
            val rulesMap = rules.mapValues { (_, field) -> field.text.toString().trim().let { if (it.isEmpty()) mutableListOf() else it.split(',', ';', ' ').filter { it.isNotBlank() }.map { it.toInt() }.toMutableList() } }.toMutableMap()
            require(rulesMap.values.all { it.size <= 2 && it.distinct().size == it.size && it.all { n -> n in 1..6 } }) { "Jede Regel erwartet keine, eine oder zwei unterschiedliche Notenzahlen von 1 bis 6." }
            if (mutate { it.settings.apply { this.codes = codes; this.rules = rulesMap; suggestions = enabled.isChecked; autoSuggest = auto.isChecked; reopenSuggest = reopen.isChecked; rememberZoom = remember.isChecked } }) { dialog.dismiss() }
        })
        body.addView(button("Vorschlagsregeln auf Standard zurücksetzen") { confirm("Standardregeln wiederherstellen?", "Deine eigenen Vorschlagsregeln werden ersetzt. Noten und Notizen bleiben unverändert.") { if (mutate { it.settings.rules = defaultRules() }) { dialog.dismiss(); settingsDialog() } } })
        body.addView(button("App-Passwort ändern") { passwordDialog("Neues App-Passwort", minimumLength = 1) { chars -> background("Passwort wird geändert …", chars, action = { repo.changePassword(chars) }) } })
    }
    private fun passwordDialog(title: String, minimumLength: Int = 8, action: (CharArray) -> Unit) {
        val body = content(); val passwordField = PasswordField(this); val password = passwordField.input; body.addView(passwordField); val dialog = show(title, body)
        body.addView(button("Fortfahren", true) { val value = password.text.toString(); require(value.isNotEmpty()) { "Bitte ein Passwort eingeben." }; require(value.length >= minimumLength) { "Für die Sicherung mindestens acht Zeichen verwenden." }; passwordField.clear(); dialog.dismiss(); action(value.toCharArray()) })
    }
    private fun <T> background(message: String, chars: CharArray, action: () -> T, completed: (T) -> Unit = {}) {
        require(!busy) { "Bitte den laufenden Vorgang abwarten." }; busy = true; val token = generation
        val progress = AlertDialog.Builder(this).setMessage(message).setCancelable(false).create(); track(progress); progress.show()
        worker.execute { val result = runCatching(action); chars.fill('\u0000'); runOnUiThread { progress.dismiss(); if (token == generation && !isDestroyed) { busy = false; result.onSuccess { value -> render(); completed(value);  }.onFailure { error(it.message ?: "Vorgang fehlgeschlagen.") } } } }
    }
    private fun backupMenu() {
        val body = content(); body.addView(text("Verschlüsselte Sicherungen enthalten alle Klassen, Sitzpläne, Raumvorlagen, Abhaklisten mit Häkchen/Notizen und Einstellungen. Wähle einen lokalen Speicherort. Merke dir das Sicherungspasswort: Eine spätere Änderung des App-Passworts ändert ältere Dateien nicht.", 15f, muted))
        body.addView(button("Vollständige Sicherung exportieren", true) { exportBackup() }); body.addView(button("Sicherung importieren / vollständig wiederherstellen") { pickFile(102) }); show("Lokale Sicherung", body)
    }
    private fun exportBackup(afterSaved: (() -> Unit)? = null) {
        passwordDialog("Sicherungspasswort festlegen") { chars ->
            val snapshot = Codec.copy(state())
            background("Sicherung wird verschlüsselt …", chars, { Crypto.export(snapshot, chars) }) { encrypted ->
                pendingExport = encrypted
                afterBackupExport = afterSaved
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply { type = "application/octet-stream"; addCategory(Intent.CATEGORY_OPENABLE); putExtra(Intent.EXTRA_LOCAL_ONLY, true); putExtra(Intent.EXTRA_TITLE, "Unterricht-${LocalDate.now()}.sitzplan") }
                startActivityForResult(intent, 103)
            }
        }
    }
    private var afterBackupExport: (() -> Unit)? = null
    private fun pickFile(code: Int) {
        val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply { addCategory(Intent.CATEGORY_OPENABLE); type = "*/*"; putExtra(Intent.EXTRA_LOCAL_ONLY, true) }; startActivityForResult(intent, code)
    }
    @Deprecated("Uses platform document picker for API 26 compatibility")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        val uri = data?.data
        if (resultCode != RESULT_OK || uri == null) { pendingExport?.fill(0); pendingExport = null; afterBackupExport = null; return }
        if (repo.state == null) { if (requestCode != 103) resumedResult = requestCode to uri; else error("Die App wurde zwischenzeitlich gesperrt. Bitte exportiere nach dem Entsperren erneut."); return }
        processFile(requestCode, uri)
    }
    private fun readLimited(uri: Uri, limit: Int): ByteArray = contentResolver.openInputStream(uri)?.use { input ->
        val output = java.io.ByteArrayOutputStream(); val buffer = ByteArray(8192); var total = 0
        while (true) { val count = input.read(buffer); if (count < 0) break; total += count; require(total <= limit) { "Die Datei ist zu groß." }; output.write(buffer, 0, count) }; output.toByteArray()
    } ?: kotlin.error("Die Datei kann nicht geöffnet werden.")
    private fun processFile(code: Int, uri: Uri) { safe {
        when (code) {
            101 -> csvMapping(readLimited(uri, 5_000_000))
            102 -> { val bytes = readLimited(uri, 32_000_000); passwordDialog("Passwort dieser Sicherung", minimumLength = 1) { chars ->
                background("Sicherung wird geprüft …", chars, { val result = Crypto.open(bytes, chars); try { result.second } finally { result.first.close() } }) { imported -> pendingImported = imported; confirmRestore() }
            } }
            103 -> {
                val bytes = pendingExport ?: kotlin.error("Der Export ist nicht mehr verfügbar. Bitte erneut beginnen.")
                try { contentResolver.openOutputStream(uri, "w")?.use { it.write(bytes); it.flush() } ?: kotlin.error("Der Speicherort kann nicht beschrieben werden.") } finally { bytes.fill(0); pendingExport = null }
                Toast.makeText(this, "Verschlüsselte Sicherung gespeichert", Toast.LENGTH_LONG).show(); val next = afterBackupExport; afterBackupExport = null; next?.invoke()
            }
        }
    } }
    private fun confirmRestore() {
        val imported = pendingImported ?: return
        val body = content(); body.addView(text("Geprüfte Sicherung: ${imported.courses.size} Klassen, ${imported.checklists.size} Abhaklisten, ${imported.courses.sumOf { it.seatPlans.size }} Sitzpläne, ${imported.roomTemplates.size} Raumvorlagen, ${imported.courses.sumOf { it.students.size }} Schüler, ${imported.courses.sumOf { it.notes.size }} Notizen, ${imported.courses.sumOf { it.grades.size }} Noten.\n\nDer aktuelle Datenbestand wird vollständig ersetzt. Das aktuelle App-Passwort bleibt bestehen.", 16f, ink))
        val dialog = show("Wiederherstellung vorbereiten", body)
        fun restore() { confirm("Datenbestand endgültig ersetzen?", "Die geprüfte Sicherung ersetzt alle derzeitigen Klassen, Abhaklisten und Einstellungen.") { safe { repo.restore(imported); pendingImported = null; dialogs.toList().forEach { it.dismiss() }; editing = false; resetDate(); seatView = null; render(true) } } }
        body.addView(button("Zuerst aktuellen Bestand sichern (empfohlen)", true) { exportBackup { dialog.dismiss(); restore() } })
        body.addView(button("Ohne zusätzliche Sicherung fortfahren") { dialog.dismiss(); restore() })
    }
}
