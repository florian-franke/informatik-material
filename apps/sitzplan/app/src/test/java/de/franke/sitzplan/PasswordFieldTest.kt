package de.franke.sitzplan

import android.provider.Settings
import android.text.method.PasswordTransformationMethod
import android.view.View
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [26])
class PasswordFieldTest {
    private fun displayed(field: PasswordField): String = field.input.transformationMethod?.getTransformation(field.input.text, field.input)?.toString() ?: field.input.text.toString()
    @Test fun firstAndSubsequentCharactersAreMaskedEvenWhenSystemPreviewIsEnabled() {
        val context = RuntimeEnvironment.getApplication()
        Settings.System.putInt(context.contentResolver, Settings.System.TEXT_SHOW_PASSWORD, 1)
        val field = PasswordField(context)
        field.input.setText("A"); assertEquals("•", displayed(field))
        field.input.append("b7!"); assertEquals("••••", displayed(field)); assertEquals("Ab7!", field.input.text.toString())
        assertTrue(field.input.transformationMethod is PasswordTransformationMethod)
    }
    @Test fun eyeTogglesVisibilityWithoutChangingTextOrSelection() {
        val field = PasswordField(RuntimeEnvironment.getApplication()); field.input.setText("Geheim"); field.input.setSelection(2, 4)
        assertEquals("Passwort anzeigen", field.visibilityButton.contentDescription)
        field.visibilityButton.performClick(); assertEquals("Geheim", displayed(field)); assertEquals(2, field.input.selectionStart); assertEquals(4, field.input.selectionEnd); assertEquals("Passwort verbergen", field.visibilityButton.contentDescription)
        field.visibilityButton.performClick(); assertEquals("••••••", displayed(field)); assertEquals("Geheim", field.input.text.toString()); assertEquals(2, field.input.selectionStart); assertEquals(4, field.input.selectionEnd)
    }
    @Test fun losingWindowFocusAndClearingRestoreHiddenState() {
        val field = PasswordField(RuntimeEnvironment.getApplication()); field.input.setText("a"); field.visibilityButton.performClick()
        field.onWindowFocusChanged(false); assertEquals("•", displayed(field)); assertEquals("Passwort anzeigen", field.visibilityButton.contentDescription)
        field.visibilityButton.performClick(); field.clear(); field.input.setText("b"); assertEquals("•", displayed(field)); assertFalse(field.isSaveEnabled); assertFalse(field.input.isSaveEnabled)
    }
    @Test fun eyeHasItsOwnTouchTargetAtRightOfInputAndMaskSupportsTextLayout() {
        val field = PasswordField(RuntimeEnvironment.getApplication()); field.input.setText("abcd")
        val scale = field.resources.displayMetrics.density
        field.measure(View.MeasureSpec.makeMeasureSpec((320 * scale).toInt(), View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec((64 * scale).toInt(), View.MeasureSpec.EXACTLY)); field.layout(0, 0, field.measuredWidth, field.measuredHeight)
        assertTrue(field.visibilityButton.left >= field.input.right); assertTrue(field.visibilityButton.width >= (48 * scale).toInt()); assertTrue(field.visibilityButton.height >= (48 * scale).toInt())
        val masked = field.input.transformationMethod.getTransformation(field.input.text, field.input)
        assertEquals("••", masked.subSequence(1, 3)); val chars = CharArray(4); (masked as android.text.GetChars).getChars(0, 4, chars, 0); assertArrayEquals(charArrayOf('•', '•', '•', '•'), chars)
    }
}
