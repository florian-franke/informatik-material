package de.franke.sitzplan

import android.content.Context
import android.widget.HorizontalScrollView

/** Keeps the fixed date header and the entry grid at exactly the same horizontal offset. */
class LinkedHorizontalScrollView(context: Context) : HorizontalScrollView(context) {
    var partner: LinkedHorizontalScrollView? = null
    override fun onScrollChanged(l: Int, t: Int, oldl: Int, oldt: Int) {
        super.onScrollChanged(l, t, oldl, oldt)
        partner?.let { if (it.scrollX != l) it.scrollTo(l, 0) }
    }
}
