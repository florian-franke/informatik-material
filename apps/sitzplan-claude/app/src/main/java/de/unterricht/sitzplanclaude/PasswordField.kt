package de.unterricht.sitzplanclaude

import android.content.Context
import android.graphics.Rect
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.InputType
import android.text.method.TransformationMethod
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.EditText
import android.widget.ImageButton
import android.widget.LinearLayout

/**
 * Passwortfeld mit genau einem Eingabefeld und Augen-Schaltfläche.
 * Verdeckt ab dem ersten Zeichen vollständig – ohne die kurze Android-Zeichenvorschau,
 * weil statt PasswordTransformationMethod eine eigene Maskierung verwendet wird.
 */
class PasswordField(context: Context, hint: String) : LinearLayout(context) {
    val edit: EditText = EditText(context)
    private val eye = ImageButton(context)
    private var visible = false

    /** Maskierte Sicht auf den Text: jede Position wird als „•“ dargestellt, auch das zuletzt getippte Zeichen. */
    private class Masked(private val src: CharSequence) : CharSequence {
        override val length: Int get() = src.length
        override fun get(index: Int): Char = '•'
        override fun subSequence(startIndex: Int, endIndex: Int): CharSequence = Masked(src.subSequence(startIndex, endIndex))
        override fun toString(): String = "•".repeat(src.length)
    }

    private object NoEchoMask : TransformationMethod {
        override fun getTransformation(source: CharSequence, view: View?): CharSequence = Masked(source)
        override fun onFocusChanged(view: View?, sourceText: CharSequence?, focused: Boolean, direction: Int, previouslyFocusedRect: Rect?) {}
    }

    init {
        orientation = HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
        val d = resources.displayMetrics.density
        background = GradientDrawable().apply {
            cornerRadius = 10 * d
            setColor(0xFFFFFFFF.toInt())
            setStroke((1.5f * d).toInt(), 0xFF9AA5B1.toInt())
        }
        edit.hint = hint
        edit.setSingleLine(true)
        edit.setTextSize(TypedValue.COMPLEX_UNIT_SP, 20f)
        edit.background = null
        edit.setPadding((14 * d).toInt(), (12 * d).toInt(), (6 * d).toInt(), (12 * d).toInt())
        edit.isSaveEnabled = false
        edit.importantForAutofill = View.IMPORTANT_FOR_AUTOFILL_NO
        edit.imeOptions = EditorInfo.IME_ACTION_DONE or EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING
        edit.contentDescription = hint
        addView(edit, LayoutParams(0, LayoutParams.WRAP_CONTENT, 1f))

        val size = (56 * d).toInt() // Touchfläche deutlich über 48 dp
        eye.setBackgroundColor(0x00000000)
        eye.minimumWidth = size
        eye.minimumHeight = size
        eye.scaleType = android.widget.ImageView.ScaleType.CENTER
        eye.setOnClickListener { setRevealed(!visible) }
        addView(eye, LayoutParams(size, size))
        setRevealed(false)
    }

    fun setRevealed(show: Boolean) {
        visible = show
        val sel = edit.selectionEnd.coerceAtLeast(0)
        if (show) {
            edit.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            edit.transformationMethod = null
        } else {
            edit.inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            edit.transformationMethod = NoEchoMask
        }
        edit.typeface = Typeface.DEFAULT
        edit.setSelection(sel.coerceAtMost(edit.text.length))
        eye.setImageResource(if (show) R.drawable.ic_eye_off else R.drawable.ic_eye)
        eye.contentDescription = if (show) "Passwort verbergen" else "Passwort anzeigen"
    }

    /** Beim Verlassen des Fensters wieder verdecken. */
    override fun onWindowFocusChanged(hasWindowFocus: Boolean) {
        super.onWindowFocusChanged(hasWindowFocus)
        if (!hasWindowFocus && visible) setRevealed(false)
    }

    /** Passwort als CharArray entnehmen und das Feld leeren. */
    fun takePassword(): CharArray {
        val t = edit.text
        val out = CharArray(t.length)
        t.getChars(0, t.length, out, 0)
        return out
    }

    fun clear() {
        edit.text.clear()
    }

    val isEmpty: Boolean get() = edit.text.isEmpty()
    val length: Int get() = edit.text.length
}
