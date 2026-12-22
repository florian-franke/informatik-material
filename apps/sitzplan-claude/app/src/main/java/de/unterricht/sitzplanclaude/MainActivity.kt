package de.unterricht.sitzplanclaude

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.OpenableColumns
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.util.TypedValue
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.TextView
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.util.concurrent.ConcurrentHashMap

/**
 * Native Hülle: Sperrbildschirm, Verschlüsselung, Dateien und Android-Dateiauswahl.
 * Die Unterrichtsoberfläche läuft als lokale Webseite aus den App-Assets (kein Internet, keine Berechtigungen).
 */
class MainActivity : Activity() {

    private lateinit var store: VaultStore
    private var web: WebView? = null
    private val ui = Handler(Looper.getMainLooper())
    private val payloads = ConcurrentHashMap<Int, String>()

    private class PendingExport(val json: String, val password: CharArray, val fileName: String, val id: Int)
    private var pendingExport: PendingExport? = null
    private var pendingImportId = 0
    private var pendingCsvId = 0
    private class PendingText(val text: String, val fileName: String, val id: Int)
    private var pendingText: PendingText? = null

    // Sperrbildschirm
    private var lockField: PasswordField? = null
    private var unlocking = false
    private var lockNotice: String? = null

    private val dark = 0xFF0F1B24.toInt()
    private val petrol = 0xFF0E7C86.toInt()
    private val ink = 0xFF0F172A.toInt()
    private val muted = 0xFF475569.toInt()
    private val danger = 0xFFB91C1C.toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Schutz vor Bildschirmfotos und verdeckte Vorschau in der App-Übersicht
        window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
        store = VaultStore(filesDir)
        if (Session.dek != null) showApp() else showLock()
    }

    override fun onDestroy() {
        destroyWeb()
        super.onDestroy()
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    // ================================================================== Sperrbildschirm

    private fun showLock(notice: String? = lockNotice) {
        destroyWeb()
        lockNotice = notice
        val setup = !store.isSetUp()
        val wide = resources.configuration.screenWidthDp >= 720
        val keep = lockField?.edit?.text?.toString()

        val scroll = ScrollView(this).apply { isFillViewport = true; setBackgroundColor(dark) }
        val outer = LinearLayout(this).apply {
            orientation = if (wide) LinearLayout.HORIZONTAL else LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(28), dp(28), dp(28), dp(28))
        }
        scroll.addView(outer, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))

        // Infobereich
        val info = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val title = SpannableStringBuilder("Sitzplan Claude")
        title.setSpan(ForegroundColorSpan(0xFF7DD3DB.toInt()), 9, title.length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
        info.addView(text(title, 40f, 0xFFFFFFFF.toInt(), true))
        info.addView(text("Sitzpläne, Beobachtungen und mündliche Noten – nur auf diesem Tablet, verschlüsselt gespeichert. Ohne Internet, ohne Konto.", 18f, 0xFFCBD5E1.toInt()).apply {
            setPadding(0, dp(10), 0, dp(18))
        })

        // Formular
        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(26), dp(24), dp(26), dp(22))
            background = GradientDrawable().apply { cornerRadius = dp(18).toFloat(); setColor(0xFFFFFFFF.toInt()) }
        }
        card.addView(text(if (setup) "Passwort festlegen" else "Entsperren", 26f, ink, true))
        card.addView(text(
            if (setup) "Legen Sie ein App-Passwort fest. Jede Länge ab einem Zeichen ist erlaubt, eine Wiederholung ist nicht nötig. Ohne dieses Passwort sind die gespeicherten Daten nicht zugänglich – nur eine exportierte Sicherung ermöglicht dann eine Wiederherstellung."
            else "App-Passwort eingeben. Die Sitzung bleibt entsperrt – auch bei Bildschirm aus oder im Hintergrund –, bis Sie „Sperren“ tippen oder die App neu gestartet wird.",
            16f, muted).apply { setPadding(0, dp(8), 0, dp(16)) })
        if (notice != null) {
            card.addView(text(notice, 16f, 0xFF92400E.toInt()).apply {
                setPadding(dp(12), dp(10), dp(12), dp(10))
                background = GradientDrawable().apply { cornerRadius = dp(10).toFloat(); setColor(0xFFFEF3C7.toInt()) }
            }, lp(bottom = 14))
        }
        val pw = PasswordField(this, "App-Passwort")
        lockField = pw
        if (!keep.isNullOrEmpty()) pw.edit.setText(keep)
        card.addView(pw, lp())
        val err = text("", 16f, danger).apply { visibility = View.GONE; setPadding(0, dp(10), 0, 0) }
        err.accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
        card.addView(err)
        val busyRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; visibility = View.GONE
            setPadding(0, dp(12), 0, 0)
            addView(ProgressBar(this@MainActivity), LinearLayout.LayoutParams(dp(28), dp(28)))
            addView(text("Schlüssel wird berechnet …", 16f, muted).apply { setPadding(dp(12), 0, 0, 0) })
        }
        card.addView(busyRow)
        val go = primaryButton(if (setup) "Passwort festlegen und starten" else "Entsperren")
        card.addView(go, lp(top = 16))
        if (!setup) {
            val forgot = flatButton("Passwort vergessen?")
            forgot.setOnClickListener { forgotPassword() }
            card.addView(forgot, lp(top = 6))
        }

        fun setBusy(b: Boolean) {
            unlocking = b
            busyRow.visibility = if (b) View.VISIBLE else View.GONE
            go.isEnabled = !b
            pw.edit.isEnabled = !b
        }

        fun submit() {
            if (unlocking) return
            if (pw.isEmpty) {
                err.text = "Bitte ein Passwort eingeben (mindestens ein Zeichen)."
                err.visibility = View.VISIBLE
                return
            }
            err.visibility = View.GONE
            val chars = pw.takePassword()
            setBusy(true)
            Session.io.execute {
                val t0 = SystemClock.elapsedRealtime()
                try {
                    val dek: ByteArray
                    if (setup) {
                        dek = CryptoBox.newDataKey()
                        store.writeVault(CryptoBox.wrapKey(dek, chars))
                    } else {
                        dek = CryptoBox.unwrapKey(store.readVault(), chars)
                    }
                    Session.dek = dek
                    Session.lastUnlockMs = SystemClock.elapsedRealtime() - t0
                    ui.post {
                        if (isDestroyed) return@post
                        unlocking = false
                        lockNotice = null
                        pw.clear()
                        lockField = null
                        showApp()
                    }
                } catch (e: CryptoBox.WrongPasswordException) {
                    ui.post {
                        setBusy(false)
                        pw.clear()
                        err.text = "Das Passwort ist nicht korrekt."
                        err.visibility = View.VISIBLE
                        pw.edit.requestFocus()
                    }
                } catch (e: Exception) {
                    ui.post {
                        setBusy(false)
                        err.text = "Entsperren nicht möglich: " + (e.message ?: e.javaClass.simpleName)
                        err.visibility = View.VISIBLE
                    }
                } finally {
                    chars.fill('\u0000')
                }
            }
        }
        go.setOnClickListener { submit() }
        pw.edit.setOnEditorActionListener { _, actionId, event ->
            if (actionId == EditorInfo.IME_ACTION_DONE || (event != null && event.keyCode == KeyEvent.KEYCODE_ENTER && event.action == KeyEvent.ACTION_UP)) {
                submit(); true
            } else false
        }

        if (wide) {
            outer.addView(info, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply { rightMargin = dp(40) })
            outer.addView(card, LinearLayout.LayoutParams(dp(500), ViewGroup.LayoutParams.WRAP_CONTENT))
        } else {
            outer.addView(info, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
            outer.addView(card, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
        }
        setContentView(scroll)
        pw.edit.requestFocus()
        ui.postDelayed({
            if (lockField === pw) (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).showSoftInput(pw.edit, InputMethodManager.SHOW_IMPLICIT)
        }, 250)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        // Sperrbildschirm an Hoch-/Querformat anpassen; die Weboberfläche passt sich selbst an.
        if (web == null && !unlocking && lockField != null) showLock()
    }

    private fun forgotPassword() {
        secure(AlertDialog.Builder(this)
            .setTitle("Passwort vergessen?")
            .setMessage("Ohne das Passwort lassen sich die gespeicherten Daten nicht entschlüsseln – auch nicht durch den Entwickler.\n\nMöglich ist nur ein Neubeginn mit leerem Datenbestand. Danach können Sie eine zuvor exportierte Sicherung (.sitzplan) mit deren Sicherungspasswort wiederherstellen.\n\nAlle Klassen, Sitzpläne, Notizen und Noten auf diesem Tablet werden dabei gelöscht.")
            .setNegativeButton("Abbrechen", null)
            .setPositiveButton("Weiter …") { _, _ ->
                secure(AlertDialog.Builder(this)
                    .setTitle("Wirklich alles löschen?")
                    .setMessage("Der verschlüsselte Datenbestand wird endgültig gelöscht. Dieser Schritt kann nicht rückgängig gemacht werden.")
                    .setNegativeButton("Abbrechen", null)
                    .setPositiveButton("Alles löschen und neu einrichten") { _, _ ->
                        Session.io.execute {
                            Session.clear()
                            store.wipe()
                            ui.post { lockField?.clear(); showLock("Der Datenbestand wurde gelöscht. Legen Sie ein neues Passwort fest.") }
                        }
                    }.create()).show()
            }.create()).show()
    }

    // ================================================================== Oberfläche (WebView)

    private fun showApp() {
        hideKeyboard()
        destroyWeb()
        val w = WebView(this)
        w.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = false
            allowFileAccess = false          // file:///android_asset bleibt trotzdem erreichbar
            allowContentAccess = false
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            textZoom = 100
            cacheMode = WebSettings.LOAD_NO_CACHE
            setGeolocationEnabled(false)
            mediaPlaybackRequiresUserGesture = true
        }
        w.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean = true
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                val u = request.url.toString()
                if (u.startsWith("file:///android_asset/www/")) return null
                // Alles andere wird blockiert (die App hat ohnehin keine Internetberechtigung)
                return WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
            }
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                if (view === web) { web = null; ui.post { if (Session.dek != null) showApp() else showLock() } }
                return true
            }
        }
        w.webChromeClient = object : WebChromeClient() {
            // Keine Konsolenausgaben ins Systemprotokoll (könnten Namen enthalten)
            override fun onConsoleMessage(consoleMessage: ConsoleMessage): Boolean = true
        }
        w.isHapticFeedbackEnabled = true
        w.addJavascriptInterface(NativeBridge(), "SitzplanNative")
        web = w
        setContentView(w)
        w.loadUrl("file:///android_asset/www/index.html")
    }

    private fun destroyWeb() {
        val w = web ?: return
        web = null
        (w.parent as? ViewGroup)?.removeView(w)
        w.stopLoading()
        w.removeJavascriptInterface("SitzplanNative")
        w.clearHistory()
        w.clearCache(true)
        w.destroy()
    }

    private fun lockNow() {
        hideKeyboard()
        destroyWeb()
        payloads.clear()
        pendingExport?.password?.fill('\u0000')
        pendingExport = null
        pendingText = null
        // Erst nach allen ausstehenden Speichervorgängen den Schlüssel vergessen
        Session.io.execute { Session.clear() }
        lockField = null
        showLock(null)
    }

    @Deprecated("Android-Rückgabe")
    override fun onBackPressed() {
        val w = web
        if (w == null) { moveTaskToBack(true); return }
        w.evaluateJavascript("(function(){try{return !!(window.SPApp&&window.SPApp.onBack());}catch(e){return false;}})()") { r ->
            if (r != "true") moveTaskToBack(true)
        }
    }

    private fun done(id: Int, status: String, message: String) {
        ui.post {
            web?.evaluateJavascript("window.SPBridge&&window.SPBridge._done($id," + JSONObject.quote(status) + "," + JSONObject.quote(message) + ")", null)
        }
    }

    /** Schnittstelle für die Weboberfläche. Aufrufe kommen auf einem Hintergrund-Thread der WebView an. */
    inner class NativeBridge {
        @JavascriptInterface
        fun loadData(): String {
            return try {
                Session.io.submit<String> {
                    val dek = Session.dek ?: throw IllegalStateException("Die App ist gesperrt.")
                    store.readData(dek) ?: ""
                }.get()
            } catch (e: Exception) {
                val c = e.cause ?: e
                "!ERR!" + (c.message ?: c.javaClass.simpleName)
            }
        }

        @JavascriptInterface
        fun saveData(json: String, id: Int) {
            Session.io.execute {
                val dek = Session.dek
                if (dek == null) { done(id, "error", "Die App ist gesperrt – nicht gespeichert."); return@execute }
                try {
                    store.writeData(dek, json)
                    done(id, "ok", "")
                } catch (e: Exception) {
                    done(id, "error", "Speichern fehlgeschlagen: " + (e.message ?: e.javaClass.simpleName))
                }
            }
        }

        @JavascriptInterface
        fun changePassword(id: Int) { ui.post { changePasswordDialog(id) } }

        @JavascriptInterface
        fun exportBackup(json: String, fileName: String, id: Int) { ui.post { exportDialog(json, fileName, id) } }

        @JavascriptInterface
        fun importBackup(id: Int) { ui.post { startImport(id) } }

        @JavascriptInterface
        fun pickCsv(id: Int) { ui.post { startCsv(id) } }

        /** Unverschlüsselte Textdatei (CSV-Tabelle, Punkteverteilung) an einem selbst gewählten Ort speichern. */
        @JavascriptInterface
        fun saveTextFile(text: String, fileName: String, mime: String, id: Int) { ui.post { startTextExport(text, fileName, mime, id) } }

        @JavascriptInterface
        fun takePayload(id: Int): String = payloads.remove(id) ?: ""

        @JavascriptInterface
        fun lock() { ui.post { lockNow() } }

        @JavascriptInterface
        fun appInfo(): String {
            val o = JSONObject()
            try {
                @Suppress("DEPRECATION")
                o.put("version", packageManager.getPackageInfo(packageName, 0).versionName)
            } catch (e: Exception) { /* ohne Versionsangabe */ }
            try { o.put("iterations", store.readVault().iterations) } catch (e: Exception) { o.put("iterations", CryptoBox.DEFAULT_ITERATIONS) }
            o.put("unlockMs", Session.lastUnlockMs)
            o.put("crypto", "PBKDF2-HMAC-SHA256 / AES-256-GCM, Format ${CryptoBox.CRYPTO_FORMAT}")
            return o.toString()
        }
    }

    // ================================================================== Passwortdialoge

    private inner class PwDialog(
        title: String, message: String, hint: String, okLabel: String, private val minLen: Int,
        private val onOk: (CharArray, PwDialog) -> Unit, private val onCancel: () -> Unit
    ) {
        val field = PasswordField(this@MainActivity, hint)
        private val err = text("", 15f, danger).apply { visibility = View.GONE; setPadding(0, dp(8), 0, 0) }
        private val busyRow = LinearLayout(this@MainActivity).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL; visibility = View.GONE
            setPadding(0, dp(10), 0, 0)
        }
        private val busyText = text("", 15f, muted).apply { setPadding(dp(10), 0, 0, 0) }
        private var finished = false
        private val dialog: AlertDialog

        init {
            busyRow.addView(ProgressBar(this@MainActivity), LinearLayout.LayoutParams(dp(24), dp(24)))
            busyRow.addView(busyText)
            val box = LinearLayout(this@MainActivity).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(24), dp(8), dp(24), dp(4))
                addView(text(message, 16f, muted).apply { setPadding(0, 0, 0, dp(14)) })
                addView(field, LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT))
                addView(err)
                addView(busyRow)
            }
            val sv = ScrollView(this@MainActivity).apply { addView(box) }
            dialog = AlertDialog.Builder(this@MainActivity)
                .setTitle(title)
                .setView(sv)
                .setPositiveButton(okLabel, null)
                .setNegativeButton("Abbrechen", null)
                .create()
            dialog.setCanceledOnTouchOutside(false)
            dialog.setOnCancelListener { cancel() }
            secure(dialog)
            dialog.window?.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE or WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
            dialog.setOnShowListener {
                dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener { submit() }
                dialog.getButton(AlertDialog.BUTTON_NEGATIVE).setOnClickListener { cancel() }
                field.edit.requestFocus()
            }
            field.edit.setOnEditorActionListener { _, actionId, _ ->
                if (actionId == EditorInfo.IME_ACTION_DONE) { submit(); true } else false
            }
            dialog.show()
        }

        private fun submit() {
            if (busyRow.visibility == View.VISIBLE) return
            if (field.length < minLen) {
                error(if (minLen <= 1) "Bitte ein Passwort eingeben (mindestens ein Zeichen)." else "Bitte mindestens $minLen Zeichen eingeben (aktuell ${field.length}).")
                return
            }
            err.visibility = View.GONE
            onOk(field.takePassword(), this)
        }

        private fun cancel() {
            if (finished) return
            finished = true
            field.clear()
            dialog.dismiss()
            onCancel()
        }

        fun busy(on: Boolean, label: String = "") {
            busyText.text = label
            busyRow.visibility = if (on) View.VISIBLE else View.GONE
            field.edit.isEnabled = !on
            dialog.getButton(AlertDialog.BUTTON_POSITIVE)?.isEnabled = !on
            dialog.getButton(AlertDialog.BUTTON_NEGATIVE)?.isEnabled = !on
        }

        fun error(msg: String) {
            busy(false)
            err.text = msg
            err.visibility = View.VISIBLE
            field.clear()
            field.edit.requestFocus()
        }

        fun close() {
            finished = true
            field.clear()
            dialog.dismiss()
        }
    }

    private fun changePasswordDialog(id: Int) {
        if (Session.dek == null) { done(id, "error", "Die App ist gesperrt."); return }
        PwDialog("App-Passwort ändern",
            "Neues App-Passwort eingeben (mindestens ein Zeichen). Alle Daten bleiben erhalten. Bereits exportierte Sicherungen behalten ihr eigenes Sicherungspasswort.",
            "Neues App-Passwort", "Passwort ändern", 1,
            onOk = { pw, d ->
                d.busy(true, "Schlüssel wird neu geschützt …")
                Session.io.execute {
                    try {
                        val dek = Session.dek ?: throw IllegalStateException("Die App ist gesperrt.")
                        store.writeVault(CryptoBox.wrapKey(dek, pw))
                        ui.post { d.close(); done(id, "ok", "") }
                    } catch (e: Exception) {
                        ui.post { d.error("Ändern fehlgeschlagen: " + (e.message ?: e.javaClass.simpleName)) }
                    } finally {
                        pw.fill('\u0000')
                    }
                }
            },
            onCancel = { done(id, "cancel", "") })
    }

    // ================================================================== Sicherung exportieren

    private fun exportDialog(json: String, fileName: String, id: Int) {
        PwDialog("Sicherung verschlüsseln",
            "Sicherungspasswort festlegen – mindestens ${CryptoBox.BACKUP_MIN_PASSWORD} Zeichen, einmalige Eingabe. Es darf dem App-Passwort entsprechen, wenn dieses lang genug ist. Ohne dieses Passwort lässt sich die Datei nicht öffnen; es gilt für diese Datei auch nach einer späteren Änderung des App-Passworts.",
            "Sicherungspasswort", "Weiter: Speicherort wählen", CryptoBox.BACKUP_MIN_PASSWORD,
            onOk = { pw, d ->
                d.close()
                pendingExport = PendingExport(json, pw, fileName, id)
                val i = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "application/octet-stream"
                    putExtra(Intent.EXTRA_TITLE, fileName)
                    putExtra(Intent.EXTRA_LOCAL_ONLY, true)
                }
                try {
                    @Suppress("DEPRECATION")
                    startActivityForResult(i, REQ_EXPORT)
                } catch (e: Exception) {
                    pw.fill('\u0000'); pendingExport = null
                    done(id, "error", "Die Android-Dateiauswahl ist nicht verfügbar.")
                }
            },
            onCancel = { done(id, "cancel", "") })
    }

    private fun finishExport(uri: Uri) {
        val p = pendingExport ?: return
        pendingExport = null
        val prog = progressDialog("Sicherung wird verschlüsselt und gespeichert …")
        Session.io.execute {
            try {
                val bytes = CryptoBox.encryptBackup(p.json.toByteArray(Charsets.UTF_8), p.password)
                val out = try { contentResolver.openOutputStream(uri, "wt") } catch (e: Exception) { contentResolver.openOutputStream(uri, "w") }
                (out ?: throw IOException("Die Datei kann nicht geschrieben werden.")).use { it.write(bytes); it.flush() }
                val name = displayName(uri) ?: p.fileName
                ui.post { prog.dismiss(); done(p.id, "ok", name) }
            } catch (e: Exception) {
                ui.post { prog.dismiss(); done(p.id, "error", "Sicherung fehlgeschlagen: " + (e.message ?: e.javaClass.simpleName)) }
            } finally {
                p.password.fill('\u0000')
            }
        }
    }

    // ================================================================== Sicherung importieren

    private fun startImport(id: Int) {
        pendingImportId = id
        if (!openDocument(REQ_IMPORT)) { pendingImportId = 0; done(id, "error", "Die Android-Dateiauswahl ist nicht verfügbar.") }
    }

    private fun continueImport(uri: Uri, id: Int) {
        val prog = progressDialog("Datei wird gelesen …")
        Session.io.execute {
            try {
                val bytes = readAll(uri, 64 * 1024 * 1024)
                CryptoBox.checkBackupHeader(bytes)
                val name = displayName(uri) ?: "Sicherung"
                ui.post {
                    prog.dismiss()
                    PwDialog("Sicherung öffnen",
                        "Sicherungspasswort für „$name“ eingeben. Vor dem Ersetzen zeigt die App den Inhalt an und fragt noch einmal nach.",
                        "Sicherungspasswort", "Öffnen", 1,
                        onOk = { pw, d ->
                            d.busy(true, "Sicherung wird entschlüsselt und geprüft …")
                            Session.io.execute {
                                try {
                                    val plain = CryptoBox.decryptBackup(bytes, pw)
                                    payloads[id] = String(plain, Charsets.UTF_8)
                                    ui.post { d.close(); done(id, "ok", "") }
                                } catch (e: CryptoBox.WrongPasswordException) {
                                    ui.post { d.error("Das Passwort passt nicht zu dieser Sicherung – oder die Datei wurde verändert.") }
                                } catch (e: Exception) {
                                    ui.post { d.close(); done(id, "error", e.message ?: e.javaClass.simpleName) }
                                } finally {
                                    pw.fill('\u0000')
                                }
                            }
                        },
                        onCancel = { done(id, "cancel", "") })
                }
            } catch (e: Exception) {
                ui.post { prog.dismiss(); done(id, "error", e.message ?: e.javaClass.simpleName) }
            }
        }
    }

    // ================================================================== CSV-Datei wählen

    private fun startCsv(id: Int) {
        pendingCsvId = id
        if (!openDocument(REQ_CSV)) { pendingCsvId = 0; done(id, "error", "Die Android-Dateiauswahl ist nicht verfügbar.") }
    }

    private fun continueCsv(uri: Uri, id: Int) {
        Session.io.execute {
            try {
                val bytes = readAll(uri, 5 * 1024 * 1024)
                val o = JSONObject()
                o.put("name", displayName(uri) ?: "Datei.csv")
                o.put("base64", CryptoBox.b64(bytes))
                payloads[id] = o.toString()
                done(id, "ok", "")
            } catch (e: Exception) {
                done(id, "error", "Datei nicht lesbar: " + (e.message ?: e.javaClass.simpleName))
            }
        }
    }

    // ================================================================== Textdatei speichern (CSV, HTML)

    private fun startTextExport(text: String, fileName: String, mime: String, id: Int) {
        val i = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = mime
            putExtra(Intent.EXTRA_TITLE, fileName)
            putExtra(Intent.EXTRA_LOCAL_ONLY, true)
        }
        pendingText = PendingText(text, fileName, id)
        try {
            @Suppress("DEPRECATION")
            startActivityForResult(i, REQ_TEXT)
        } catch (e: Exception) {
            pendingText = null
            done(id, "error", "Die Android-Dateiauswahl ist nicht verfügbar.")
        }
    }

    private fun finishTextExport(uri: Uri, p: PendingText) {
        Session.io.execute {
            try {
                val out = try { contentResolver.openOutputStream(uri, "wt") } catch (e: Exception) { contentResolver.openOutputStream(uri, "w") }
                (out ?: throw IOException("Die Datei kann nicht geschrieben werden.")).use { it.write(p.text.toByteArray(Charsets.UTF_8)); it.flush() }
                done(p.id, "ok", displayName(uri) ?: p.fileName)
            } catch (e: Exception) {
                done(p.id, "error", "Speichern fehlgeschlagen: " + (e.message ?: e.javaClass.simpleName))
            }
        }
    }

    // ================================================================== Dateiauswahl-Ergebnisse

    private fun openDocument(req: Int): Boolean {
        val i = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            type = "*/*"
            putExtra(Intent.EXTRA_LOCAL_ONLY, true)
        }
        return try {
            @Suppress("DEPRECATION")
            startActivityForResult(i, req)
            true
        } catch (e: Exception) {
            false
        }
    }

    @Deprecated("Android-Dateiauswahl")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        @Suppress("DEPRECATION")
        super.onActivityResult(requestCode, resultCode, data)
        val uri = if (resultCode == RESULT_OK) data?.data else null
        when (requestCode) {
            REQ_EXPORT -> {
                if (uri == null) {
                    val p = pendingExport
                    pendingExport = null
                    if (p != null) { p.password.fill('\u0000'); done(p.id, "cancel", "") }
                } else finishExport(uri)
            }
            REQ_IMPORT -> {
                val id = pendingImportId
                pendingImportId = 0
                if (id == 0) return
                if (uri == null) done(id, "cancel", "") else continueImport(uri, id)
            }
            REQ_TEXT -> {
                val p = pendingText
                pendingText = null
                if (p == null) return
                if (uri == null) done(p.id, "cancel", "") else finishTextExport(uri, p)
            }
            REQ_CSV -> {
                val id = pendingCsvId
                pendingCsvId = 0
                if (id == 0) return
                if (uri == null) done(id, "cancel", "") else continueCsv(uri, id)
            }
        }
    }

    // ================================================================== Hilfen

    private fun readAll(uri: Uri, limit: Int): ByteArray {
        val input = contentResolver.openInputStream(uri) ?: throw IOException("Die Datei kann nicht geöffnet werden.")
        input.use { s ->
            val out = ByteArrayOutputStream()
            val buf = ByteArray(64 * 1024)
            var total = 0
            while (true) {
                val n = s.read(buf)
                if (n < 0) break
                total += n
                if (total > limit) throw IOException("Die Datei ist zu groß.")
                out.write(buf, 0, n)
            }
            return out.toByteArray()
        }
    }

    private fun displayName(uri: Uri): String? = try {
        contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
            if (c.moveToFirst()) c.getString(0) else null
        }
    } catch (e: Exception) {
        null
    }

    private fun progressDialog(label: String): AlertDialog {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(24), dp(24), dp(24), dp(24))
            addView(ProgressBar(this@MainActivity), LinearLayout.LayoutParams(dp(32), dp(32)))
            addView(text(label, 17f, ink).apply { setPadding(dp(16), 0, 0, 0) })
        }
        val d = AlertDialog.Builder(this).setView(row).setCancelable(false).create()
        secure(d)
        d.show()
        return d
    }

    private fun secure(d: AlertDialog): AlertDialog {
        d.window?.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
        return d
    }

    private fun hideKeyboard() {
        val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
        imm.hideSoftInputFromWindow(window.decorView.windowToken, 0)
    }

    private fun text(s: CharSequence, sp: Float, color: Int, bold: Boolean = false): TextView = TextView(this).apply {
        text = s
        setTextSize(TypedValue.COMPLEX_UNIT_SP, sp)
        setTextColor(color)
        if (bold) typeface = Typeface.DEFAULT_BOLD
        setLineSpacing(0f, 1.15f)
    }

    private fun primaryButton(label: String): Button = Button(this).apply {
        text = label
        isAllCaps = false
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 19f)
        setTextColor(0xFFFFFFFF.toInt())
        typeface = Typeface.DEFAULT_BOLD
        minHeight = dp(58)
        stateListAnimator = null
        background = GradientDrawable().apply { cornerRadius = dp(12).toFloat(); setColor(petrol) }
    }

    private fun flatButton(label: String): Button = Button(this, null, android.R.attr.borderlessButtonStyle).apply {
        text = label
        isAllCaps = false
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
        setTextColor(petrol)
        minHeight = dp(52)
    }

    private fun lp(top: Int = 0, bottom: Int = 0) = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
        topMargin = dp(top); bottomMargin = dp(bottom)
    }

    companion object {
        private const val REQ_EXPORT = 41
        private const val REQ_IMPORT = 42
        private const val REQ_CSV = 43
        private const val REQ_TEXT = 44
    }
}
