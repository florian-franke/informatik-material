package de.franke.sitzplan

import android.content.Context
import android.view.View
import android.view.ViewGroup

/** Wraps touch actions into additional rows when the available width is narrow. */
class ActionFlow(context: Context) : ViewGroup(context) {
    private val gap = (6 * resources.displayMetrics.density).toInt()
    override fun generateDefaultLayoutParams(): LayoutParams = LayoutParams(LayoutParams.WRAP_CONTENT, LayoutParams.WRAP_CONTENT)
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val available = (MeasureSpec.getSize(widthMeasureSpec) - paddingLeft - paddingRight).coerceAtLeast(0)
        var x = 0; var y = 0; var rowHeight = 0; var widest = 0
        for (i in 0 until childCount) {
            val child = getChildAt(i); if (child.visibility == View.GONE) continue
            child.measure(MeasureSpec.makeMeasureSpec(available, MeasureSpec.AT_MOST), MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED))
            if (x > 0 && x + child.measuredWidth > available) { widest = maxOf(widest, x - gap); x = 0; y += rowHeight + gap; rowHeight = 0 }
            x += child.measuredWidth + gap; rowHeight = maxOf(rowHeight, child.measuredHeight)
        }
        widest = maxOf(widest, (x - gap).coerceAtLeast(0))
        setMeasuredDimension(resolveSize(widest + paddingLeft + paddingRight, widthMeasureSpec), resolveSize(y + rowHeight + paddingTop + paddingBottom, heightMeasureSpec))
    }
    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
        var x = paddingLeft; var y = paddingTop; var rowHeight = 0
        for (i in 0 until childCount) {
            val child = getChildAt(i); if (child.visibility == View.GONE) continue
            if (x > paddingLeft && x + child.measuredWidth > width - paddingRight) { x = paddingLeft; y += rowHeight + gap; rowHeight = 0 }
            child.layout(x, y, x + child.measuredWidth, y + child.measuredHeight)
            x += child.measuredWidth + gap; rowHeight = maxOf(rowHeight, child.measuredHeight)
        }
    }
}
