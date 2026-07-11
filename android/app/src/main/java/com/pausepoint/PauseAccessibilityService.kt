package com.pausepoint

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.AccessibilityServiceInfo
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import org.json.JSONArray

/**
 * Detects when a watched app moves to the foreground and launches the full-screen
 * pause overlay (FR-3, §4.3). It ONLY inspects package names to detect launches;
 * it never reads screen content (§7.1). Fail-open: any error here must not trap the
 * user — we simply do not show the pause (NFR-3).
 */
class PauseAccessibilityService : AccessibilityService() {

    companion object {
        /** Guards against re-triggering while the overlay is already up. */
        var lastHandled: String? = null
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        serviceInfo =
            AccessibilityServiceInfo().apply {
                eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
                feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC
                flags = AccessibilityServiceInfo.FLAG_INCLUDE_NOT_IMPORTANT_VIEWS
                notificationTimeout = 100
            }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        try {
            if (event == null) return
            val pkg = event.packageName?.toString() ?: return
            if (pkg == applicationContext.packageName) return

            if (pkg in watchedPackages()) {
                if (lastHandled == pkg) return
                lastHandled = pkg
                launchOverlay(pkg)
            } else {
                lastHandled = null
            }
        } catch (e: Exception) {
            // Fail open: never crash the target app.
            lastHandled = null
        }
    }

    override fun onInterrupt() {}

    private fun watchedPackages(): Set<String> {
        val prefs = getSharedPreferences(PauseModule.PREFS, MODE_PRIVATE)
        val json = prefs.getString(PauseModule.KEY_WATCHED, "[]") ?: "[]"
        val arr = JSONArray(json)
        val set = mutableSetOf<String>()
        for (i in 0 until arr.length()) set.add(arr.getString(i))
        return set
    }

    private fun launchOverlay(targetPackage: String) {
        val countdown =
            getSharedPreferences(PauseModule.PREFS, MODE_PRIVATE)
                .getInt(PauseModule.KEY_COUNTDOWN, 10)
        val intent =
            Intent(this, PauseOverlayActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                putExtra("targetPackage", targetPackage)
                putExtra("countdown", countdown)
            }
        startActivity(intent)
    }
}
