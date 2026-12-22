package de.franke.sitzplan

import android.content.ClipData
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.RectF
import android.view.DragEvent
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import android.view.View
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min

internal fun seatFillColor(sickness: SicknessState, grades: Int, occupied: Boolean): Int = when {
    sickness == SicknessState.CURRENT -> Color.rgb(37, 99, 235)
    sickness == SicknessState.PREVIOUS -> Color.rgb(219, 234, 254)
    grades >= 2 -> Color.rgb(71, 85, 105)
    grades == 1 -> Color.rgb(226, 232, 240)
    !occupied -> Color.rgb(241, 245, 249)
    else -> Color.WHITE
}

class SeatPlanView(context: Context) : View(context) {
    var course: Course? = null
    var settings = Settings()
    var editing = false
    var entryDate: String? = null
    var onSeat: (String) -> Unit = {}
    var onEmpty: (Int, Int) -> Unit = { _, _ -> }
    var onMove: (String, Int, Int) -> Unit = { _, _, _ -> }
    var onAssign: (String, String) -> Unit = { _, _ -> }
    var onViewport: (Float, Float, Float) -> Unit = { _, _, _ -> }
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val seatRect = RectF()
    private data class Visual(val name: String, val subtitle: String, val notes: String, val status: String, val gradeCount: Int, val ready: Boolean, val sickness: SicknessState) {
        val metadata = listOf(subtitle to 14f, notes to 21f, status to 13f).filter { it.first.isNotEmpty() }
        val metadataHeight = metadata.sumOf { (it.second + 3f).toDouble() }.toFloat()
        val nameHeight = 82f - metadataHeight - if (metadata.isEmpty()) 0f else 4f
        val nameBlock by lazy { SeatNameSizing.fit(name, 136f, nameHeight) }
    }
    private var visuals: Map<String, Visual> = emptyMap()
    private val cellW = 168f; private val cellH = 112f
    private var baseScale = 1f; private var scale = 1f; private var originX = 0f; private var originY = 0f
    private var offsetX = 0f; private var offsetY = 0f
    private var downX = 0f; private var downY = 0f; private var lastX = 0f; private var lastY = 0f
    private var moved = false; private var multiple = false; private var movingSeat: String? = null
    private var dragX = 0f; private var dragY = 0f
    private val scaler = ScaleGestureDetector(context, object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
        override fun onScale(detector: ScaleGestureDetector): Boolean {
            val next = (scale * detector.scaleFactor).coerceIn(baseScale * .2f, baseScale * 8f)
            val ratio = next / scale
            offsetX = detector.focusX - (detector.focusX - offsetX) * ratio
            offsetY = detector.focusY - (detector.focusY - offsetY) * ratio
            scale = next; moved = true; multiple = true; movingSeat = null; invalidate(); return true
        }
    })
    init {
        isFocusable = true
        contentDescription = "Sitzplan. Zwei Finger zum Zoomen. Ein Sitzplatz öffnet die Bewertung."
        setOnDragListener { _, event ->
            when (event.action) {
                DragEvent.ACTION_DRAG_STARTED -> editing && event.clipDescription?.hasMimeType("text/plain") == true
                DragEvent.ACTION_DRAG_ENTERED, DragEvent.ACTION_DRAG_LOCATION, DragEvent.ACTION_DRAG_EXITED -> true
                DragEvent.ACTION_DROP -> {
                    val studentId = event.clipData.getItemAt(0).text.toString()
                    val seat = hit(event.x, event.y)
                    if (seat != null) onAssign(seat.id, studentId)
                    true
                }
                DragEvent.ACTION_DRAG_ENDED -> true
                else -> false
            }
        }
    }
    fun refresh(value: Course, opts: Settings, reset: Boolean = false) {
        course = value; settings = opts
        val date = entryDate ?: value.targetDate(java.time.LocalDate.now())
        val previous = visuals
        visuals = value.seats.associate { seat ->
            val student = seat.studentId?.let { id -> value.students.firstOrNull { it.id == id } }
            val grades = student?.let { value.studentGrades(it.id) }.orEmpty()
            val round = student?.let { value.openRound(it.id) }
            val notes = round?.let { value.roundNotes(it.id) }.orEmpty()
            val sickness = student?.let { value.sicknessState(it.id, date) } ?: SicknessState.NONE
            val sickCount = student?.takeIf { date != null }?.let { value.sicknessCount(it.id, date) } ?: 0
            val symbols = notes.takeLast(9).joinToString(" ") { it.symbol } + if (notes.size > 9) " …" else ""
            val candidate = Visual(student?.let { value.seatDisplayName(it) } ?: "Freier Platz",
                if (grades.isNotEmpty()) grades.takeLast(4).joinToString(" · ") { opts.codes[it.value - 1] } + "  (${grades.size} Noten)" else "",
                listOf(symbols, if (sickCount >= 2) "${sickCount}k" else "").filter { it.isNotBlank() }.joinToString(" · "),
                when { sickness == SicknessState.CURRENT -> "Krank"; sickness == SicknessState.PREVIOUS -> "Letzte Stunde krank"; notes.size >= 2 -> "● Note möglich"; round != null -> "Durchgang offen"; grades.isNotEmpty() -> "✓ bewertet"; else -> "" }, grades.size, notes.size >= 2, sickness)
            val visual = previous[seat.id]?.takeIf { it == candidate } ?: candidate
            visual.nameBlock
            seat.id to visual
        }
        if (reset || baseScale == 0f) fit() else invalidate()
    }
    fun fit() {
        val c = course ?: return
        if (width == 0 || height == 0) { post { fit() }; return }
        val bounds = if (editing || c.seats.isEmpty()) RectF(0f, 0f, c.gridColumns * cellW, c.gridRows * cellH)
            else RectF(c.seats.minOf { it.x } * cellW, c.seats.minOf { it.y } * cellH, (c.seats.maxOf { it.x } + 1) * cellW, (c.seats.maxOf { it.y } + 1) * cellH)
        baseScale = min((width - 32f) / bounds.width(), (height - 32f) / bounds.height()).coerceAtLeast(.01f)
        scale = baseScale
        originX = (width - bounds.width() * scale) / 2 - bounds.left * scale
        originY = (height - bounds.height() * scale) / 2 - bounds.top * scale
        offsetX = originX; offsetY = originY
        invalidate()
    }
    fun restoreViewport() {
        val c = course ?: return
        if (settings.rememberZoom && !editing) { scale = baseScale * c.zoom; offsetX = originX + c.panX; offsetY = originY + c.panY; invalidate() }
    }
    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) { super.onSizeChanged(w, h, oldw, oldh); fit(); restoreViewport() }
    private fun hit(x: Float, y: Float): Seat? {
        val wx = (x - offsetX) / scale; val wy = (y - offsetY) / scale
        return course?.seats?.firstOrNull { wx >= it.x * cellW && wx <= (it.x + 1) * cellW - 8 && wy >= it.y * cellH && wy <= (it.y + 1) * cellH - 8 }
    }
    private fun text(canvas: Canvas, value: String, x: Float, y: Float, size: Float, color: Int, maxWidth: Float, bold: Boolean = false) {
        paint.typeface = android.graphics.Typeface.DEFAULT; paint.textAlign = Paint.Align.LEFT
        paint.textSize = size; paint.color = color; paint.style = Paint.Style.FILL; paint.isFakeBoldText = bold
        var shown = value
        while (shown.length > 1 && paint.measureText(shown) > maxWidth) shown = shown.dropLast(1)
        if (shown != value && shown.length > 1) shown = shown.dropLast(1) + "…"
        canvas.drawText(shown, x, y, paint)
    }
    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas); canvas.drawColor(Color.rgb(250, 252, 254))
        val c = course ?: return
        canvas.save(); canvas.translate(offsetX, offsetY); canvas.scale(scale, scale)
        paint.strokeWidth = 1f / scale; paint.color = if (editing) Color.rgb(223, 230, 238) else Color.rgb(239, 243, 248)
        for (x in 0..c.gridColumns) canvas.drawLine(x * cellW, 0f, x * cellW, c.gridRows * cellH, paint)
        for (y in 0..c.gridRows) canvas.drawLine(0f, y * cellH, c.gridColumns * cellW, y * cellH, paint)
        c.seats.forEach { seat ->
            val visual = visuals[seat.id] ?: return@forEach
            val count = visual.gradeCount
            val x = if (movingSeat == seat.id && moved) dragX else seat.x * cellW
            val y = if (movingSeat == seat.id && moved) dragY else seat.y * cellH
            paint.style = Paint.Style.FILL; paint.color = Color.argb(15, 15, 23, 42)
            seatRect.set(x + 3, y + 6, x + cellW - 9, y + cellH - 6)
            canvas.drawRoundRect(seatRect, 16f, 16f, paint)
            seatRect.set(x + 3, y + 3, x + cellW - 9, y + cellH - 9)
            paint.style = Paint.Style.FILL; paint.color = seatFillColor(visual.sickness, count, seat.studentId != null)
            canvas.drawRoundRect(seatRect, 16f, 16f, paint)
            paint.style = Paint.Style.STROKE; paint.strokeWidth = if (visual.ready) 3.5f else 1.3f
            paint.color = if (visual.ready) Color.rgb(202, 145, 26) else Color.rgb(203, 213, 225)
            if (seat.studentId == null) paint.pathEffect = DashPathEffect(floatArrayOf(5f, 4f), 0f)
            canvas.drawRoundRect(seatRect, 16f, 16f, paint); paint.pathEffect = null; paint.style = Paint.Style.FILL
            val dark = visual.sickness == SicknessState.CURRENT || (visual.sickness == SicknessState.NONE && count >= 2)
            val ink = if (dark) Color.WHITE else Color.rgb(15, 23, 42)
            val secondary = if (dark) Color.rgb(226, 232, 240) else Color.rgb(91, 107, 129)
            val name = visual.nameBlock
            paint.style = Paint.Style.FILL; paint.color = ink; paint.typeface = SeatNameSizing.typeface; paint.isFakeBoldText = false; paint.textAlign = Paint.Align.CENTER; paint.textSize = name.size
            name.lines.forEachIndexed { i, value -> canvas.drawText(value, x + 81f, y + 12f + name.baselines[i], paint) }
            var baseline = y + 12f + visual.nameHeight + if (visual.metadata.isEmpty()) 0f else 4f
            if (visual.subtitle.isNotEmpty()) { baseline += 14f; text(canvas, visual.subtitle, x + 15, baseline, 11.5f, secondary, cellW - 33); baseline += 3f }
            if (visual.notes.isNotEmpty()) { baseline += 21f; text(canvas, visual.notes, x + 15, baseline, 17f, ink, cellW - 33, true); baseline += 3f }
            if (visual.status.isNotEmpty()) { baseline += 13f; text(canvas, visual.status, x + 15, baseline, 10.5f, if (visual.ready && count < 2 && visual.sickness == SicknessState.NONE) Color.rgb(146, 99, 8) else secondary, cellW - 33) }
            paint.textAlign = Paint.Align.LEFT; paint.typeface = android.graphics.Typeface.DEFAULT
        }
        canvas.restore()
        if (c.seats.isEmpty()) text(canvas, "Sitzplan bearbeiten: Plätze anlegen oder automatisch verteilen", 24f, height / 2f, 17f * resources.displayMetrics.scaledDensity, Color.rgb(58, 82, 62), width - 48f)
    }
    override fun performClick(): Boolean { super.performClick(); return true }
    override fun onTouchEvent(event: MotionEvent): Boolean {
        scaler.onTouchEvent(event)
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> { downX = event.x; downY = event.y; lastX = event.x; lastY = event.y; moved = false; multiple = false; movingSeat = if (editing) hit(event.x, event.y)?.id else null; parent?.requestDisallowInterceptTouchEvent(true); return true }
            MotionEvent.ACTION_POINTER_DOWN -> { multiple = true; movingSeat = null }
            MotionEvent.ACTION_POINTER_UP -> { multiple = true; lastX = event.getX(if (event.actionIndex == 0) 1 else 0); lastY = event.getY(if (event.actionIndex == 0) 1 else 0) }
            MotionEvent.ACTION_MOVE -> {
                if (hypot(event.x - downX, event.y - downY) > 10 * resources.displayMetrics.density) moved = true
                if (!scaler.isInProgress && event.pointerCount == 1 && moved) {
                    if (movingSeat != null && !multiple) { dragX = (event.x - offsetX) / scale - cellW / 2; dragY = (event.y - offsetY) / scale - cellH / 2 }
                    else { offsetX += event.x - lastX; offsetY += event.y - lastY }
                    invalidate()
                }
                lastX = event.x; lastY = event.y
            }
            MotionEvent.ACTION_UP -> {
                if (!moved && !multiple) {
                    performClick(); val seat = hit(event.x, event.y)
                    if (seat != null) onSeat(seat.id)
                    else if (editing) {
                        val x = floor((event.x - offsetX) / scale / cellW).toInt(); val y = floor((event.y - offsetY) / scale / cellH).toInt()
                        if (x in 0 until (course?.gridColumns ?: 0) && y in 0 until (course?.gridRows ?: 0)) onEmpty(x, y)
                    }
                } else if (movingSeat != null && moved && !multiple) {
                    val c = course!!; onMove(movingSeat!!, floor((dragX + cellW / 2) / cellW).toInt().coerceIn(0, c.gridColumns - 1), floor((dragY + cellH / 2) / cellH).toInt().coerceIn(0, c.gridRows - 1))
                } else if (moved) onViewport((scale / baseScale).coerceIn(.2f, 8f), offsetX - originX, offsetY - originY)
                movingSeat = null; parent?.requestDisallowInterceptTouchEvent(false); invalidate()
            }
            MotionEvent.ACTION_CANCEL -> { movingSeat = null; moved = false; multiple = true; invalidate() }
        }
        return true
    }
}
