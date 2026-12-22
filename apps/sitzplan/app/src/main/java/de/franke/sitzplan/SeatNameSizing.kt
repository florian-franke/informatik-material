package de.franke.sitzplan

import android.graphics.Typeface
import android.text.TextPaint
import java.text.BreakIterator
import java.util.Locale

internal data class SeatNameBlock(val lines: List<String>, val size: Float, val baselines: List<Float>)

/** Fits up to two lines to the name area in seat coordinates, independently of zoom. */
internal object SeatNameSizing {
    val typeface: Typeface = Typeface.create("sans-serif-medium", Typeface.NORMAL)
    fun fit(name: String, width: Float, height: Float): SeatNameBlock {
        val paint = TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { typeface = SeatNameSizing.typeface }
        val value = name.trim().replace(Regex("\\s+"), " ")
        val characters = BreakIterator.getCharacterInstance(Locale.ROOT).apply { setText(value) }
        fun lines(): List<String> {
            if (paint.measureText(value) <= width) return listOf(value)
            var start = 0; var end = value.length
            while (start < end) { val middle = (start + end + 1) / 2; if (paint.measureText(value, 0, middle) <= width) start = middle else end = middle - 1 }
            var split = characters.preceding((start + 1).coerceAtMost(value.length)).coerceAtLeast(0)
            if (split == 0) split = characters.following(0)
            val space = value.lastIndexOf(' ', (split - 1).coerceAtLeast(0))
            if (space > 0) split = space
            return listOf(value.substring(0, split).trim(), value.substring(split).trim())
        }
        fun lineHeight(): Float = paint.fontMetrics.let { (it.descent - it.ascent).takeIf { value -> value > 0f } ?: paint.textSize }
        var low = 8f; var high = maxOf(low, height * 2)
        repeat(12) { val candidate = (low + high) / 2; paint.textSize = candidate; val measured = lines(); if (measured.all { paint.measureText(it) <= width } && lineHeight() * measured.size <= height) low = candidate else high = candidate }
        paint.textSize = low
        val fitted = lines().map { line ->
            if (paint.measureText(line) <= width) line else {
                var start = 0; var end = line.length
                while (start < end) { val middle = (start + end + 1) / 2; if (paint.measureText(line.substring(0, middle) + "…") <= width) start = middle else end = middle - 1 }
                val boundary = BreakIterator.getCharacterInstance(Locale.ROOT).apply { setText(line) }.preceding((start + 1).coerceAtMost(line.length)).coerceAtLeast(0)
                line.substring(0, boundary).trimEnd() + "…"
            }
        }
        val spacing = lineHeight(); val top = ((height - spacing * fitted.size) / 2).coerceAtLeast(0f)
        val ascent = paint.fontMetrics.ascent.takeIf { it < 0 } ?: -paint.textSize * .8f
        return SeatNameBlock(fitted, low, fitted.indices.map { top - ascent + it * spacing })
    }
}
