package de.franke.sitzplan

import android.text.TextPaint
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [26])
class SeatNameSizingTest {
    private fun assertFits(block: SeatNameBlock, width: Float, height: Float) {
        assertTrue(block.lines.size in 1..2); assertEquals(block.lines.size, block.baselines.size)
        val paint = TextPaint().apply { typeface = SeatNameSizing.typeface; textSize = block.size }
        block.lines.forEach { assertTrue("Line fits: $it", paint.measureText(it) <= width + .5f) }
        block.baselines.forEach { assertTrue(it > 0f && it <= height + .5f) }
    }
    @Test fun shortNameUsesMoreSpaceThanOldSixteenPointLabel() {
        val block = SeatNameSizing.fit("Anni", 136f, 82f); assertTrue(block.toString(), block.size > 16f); assertEquals(block.toString(), "Anni", block.lines.joinToString("")); assertFits(block, 136f, 82f)
    }
    @Test fun compoundFirstNameCanUseTwoLinesWithoutLosingLetters() {
        val name = "Anna Maria"; val block = SeatNameSizing.fit(name, 136f, 82f)
        assertEquals(name.replace(" ", ""), block.lines.joinToString("").replace(" ", "")); assertFits(block, 136f, 82f)
    }
    @Test fun nameStaysInsideSmallerAreaWhenGradesAndSymbolsArePresent() {
        val roomy = SeatNameSizing.fit("Anna", 136f, 82f); val compact = SeatNameSizing.fit("Anna", 136f, 21f)
        assertTrue(roomy.size > compact.size); assertFits(compact, 136f, 21f)
    }
    @Test fun ExceptionallyLongNameIsLimitedToTwoLinesAndEllipsized() {
        val block = SeatNameSizing.fit("ÄÖÜabcdefghijklmnop".repeat(25), 136f, 24f)
        assertFits(block, 136f, 24f); assertTrue(block.lines.any { it.contains("…") })
    }
}
