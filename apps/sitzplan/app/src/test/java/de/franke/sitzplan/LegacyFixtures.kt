package de.franke.sitzplan

import com.google.gson.JsonObject

/** Produces the actual old, flat single-plan shape for migration/crypto fixtures. */
fun legacyStateJson(state: AppState, version: Int): JsonObject {
    require(version in 1..3)
    val root = Codec.gson.toJsonTree(state).asJsonObject; root.addProperty("schema", version)
    root.remove("roomTemplates")
    root.remove("checklists"); root.remove("activeChecklistId")
    root.getAsJsonArray("courses").forEach { item ->
        val course = item.asJsonObject; val plans = course.remove("seatPlans").asJsonArray
        course.remove("sickness")
        course.getAsJsonArray("notes").forEach { it.asJsonObject.remove("comment") }
        require(plans.size() == 1)
        val plan = plans[0].asJsonObject; course.remove("activeSeatPlanId")
        listOf("gridColumns", "gridRows", "seats", "dualSeats", "zoom", "panX", "panY").forEach { key -> plan.get(key)?.let { course.add(key, it) } }
        if (version < 3) course.remove("dualSeats")
    }
    return root
}
