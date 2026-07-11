package com.pausepoint

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Native bridge for Pausepoint's Android interception.
 *
 * - Exposes permission state for the AccessibilityService (FR-13, §7.1).
 * - Receives the watch list + default countdown from JS so the service can decide
 *   when to show the pause (FR-3). Stored in SharedPreferences; the service reads it.
 * - Closes the overlay Activity on proceed / turn-back (fail-open: closing never
 *   blocks the user, NFR-3).
 */
class PauseModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "PauseModule"

    override fun getConstants(): MutableMap<String, Any> =
        hashMapOf("ownPackage" to (reactContext.packageName ?: ""))

    @ReactMethod
    fun isAccessibilityEnabled(promise: Promise) {
        promise.resolve(isServiceEnabled())
    }

    @ReactMethod
    fun canDrawOverlay(promise: Promise) {
        // Our overlay is an Activity, not a SYSTEM_ALERT_WINDOW view, but we still
        // report capability for parity / future use.
        promise.resolve(true)
    }

    @ReactMethod
    fun openAccessibilitySettings() {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactContext.startActivity(intent)
    }

    @ReactMethod
    fun setWatchedApps(json: String) {
        reactContext
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_WATCHED, json)
            .apply()
    }

    @ReactMethod
    fun setDefaultCountdown(seconds: Int) {
        reactContext
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putInt(KEY_COUNTDOWN, seconds)
            .apply()
    }

    @ReactMethod
    fun closeOverlay(goHome: Boolean) {
        PauseOverlayActivity.current?.finishOverlay(goHome)
    }

    private fun isServiceEnabled(): Boolean {
        val expected = ComponentName(reactContext, PauseAccessibilityService::class.java)
        val enabled =
            Settings.Secure.getString(
                reactContext.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES,
            )
                ?: return false
        return enabled
            .split(":")
            .any { it.equals("${expected.packageName}/${expected.className}", ignoreCase = true) }
    }

    companion object {
        const val PREFS = "pausepoint"
        const val KEY_WATCHED = "watched_apps"
        const val KEY_COUNTDOWN = "default_countdown"
    }
}
