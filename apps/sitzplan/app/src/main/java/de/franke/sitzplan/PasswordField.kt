package de.franke.sitzplan

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.text.GetChars
import android.text.InputType
import android.text.method.PasswordTransformationMethod
import android.view.Gravity
import android.view.View
import android.widget.EditText
import android.widget.ImageButton
import android.widget.LinearLayout

/** Masks every character immediately, including Android's usual last-character preview. */
private class FullyHiddenPassword : PasswordTransformationMethod() {
    override fun getTransformation(source: CharSequence, view: View): CharSequence = object : CharSequence, GetChars {
        override val length: Int get() = source.length
        override fun get(index: Int): Char { require(index in 0 until length); return '\u2022' }
        override fun subSequence(startIndex: Int, endIndex: Int): CharSequence = "\u2022".repeat(endIndex - startIndex)
        override fun getChars(start: Int, end: Int, dest: CharArray, destoff: Int) { java.util.Arrays.fill(dest, destoff, destoff + end - start, '\u2022') }
        override fun toString(): String = "\u2022".repeat(length)
    }
}

class PasswordField(context: Context) : LinearLayout(context) {
    val input = EditText(context)
    val visibilityButton = ImageButton(context)
    private val hidden = FullyHiddenPassword()
    private var revealed = false
    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()
    init {
        orientation = HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
        minimumHeight = dp(58); setPadding(dp(6), dp(2), dp(4), dp(2))
        background = GradientDrawable().apply { setColor(Color.rgb(248, 250, 252)); cornerRadius = dp(14).toFloat(); setStroke(dp(1), Color.rgb(203, 213, 225)) }
        isSaveEnabled = false; importantForAutofill = IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS
        input.apply {
            hint = "Passwort"; textSize = 17f; setTextColor(Color.rgb(15, 23, 42)); setHintTextColor(Color.rgb(100, 116, 139))
            setSingleLine(true)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
            transformationMethod = hidden
            typeface = android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.NORMAL)
            background = null; setPadding(dp(12), dp(10), dp(4), dp(10)); isSaveEnabled = false
            importantForAutofill = IMPORTANT_FOR_AUTOFILL_NO
            imeOptions = android.view.inputmethod.EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING
        }
        addView(input, LayoutParams(0, LayoutParams.WRAP_CONTENT, 1f))
        visibilityButton.apply {
            setPadding(dp(12), dp(12), dp(12), dp(12))
            imageTintList = android.content.res.ColorStateList.valueOf(Color.rgb(15, 118, 110))
            background = RippleDrawable(android.content.res.ColorStateList.valueOf(Color.argb(35, 15, 118, 110)), null, GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(Color.WHITE) })
            setOnClickListener { setRevealed(!revealed) }
        }
        addView(visibilityButton, LayoutParams(dp(48), dp(48)))
        setRevealed(false)
    }
    private fun setRevealed(value: Boolean) {
        val start = input.selectionStart; val end = input.selectionEnd
        revealed = value; input.transformationMethod = if (value) null else hidden
        if (start >= 0 && end >= 0) input.setSelection(start.coerceAtMost(input.length()), end.coerceAtMost(input.length()))
        visibilityButton.setImageResource(if (value) R.drawable.ic_eye_off else R.drawable.ic_eye)
        visibilityButton.contentDescription = if (value) "Passwort verbergen" else "Passwort anzeigen"
        visibilityButton.tooltipText = visibilityButton.contentDescription
        visibilityButton.isSelected = value
    }
    fun clear() { input.text.clear(); setRevealed(false) }
    override fun onWindowFocusChanged(hasWindowFocus: Boolean) { super.onWindowFocusChanged(hasWindowFocus); if (!hasWindowFocus) setRevealed(false) }
}
