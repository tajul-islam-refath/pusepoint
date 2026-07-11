package com.pausepoint

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.provider.Settings
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import java.io.ByteArrayOutputStream

/**
 * Native bridge for Pausepoint's Android interception.
 *
 * - Exposes permission state for the AccessibilityService (FR-13, §7.1).
 * - Lists installed apps (with base64 icon data URIs) so the watch-list picker
 *   can show real app icons (§4.1). Data URIs avoid file-path/permission issues
 *   and always render in React Native's <Image>.
 * - Receives the watch list + default countdown from JS so the service can decide
 *   when to show the pause (FR-3). Stored in SharedPreferences; the service reads it.
 * - Closes the overlay Activity on proceed / turn-back, and clears the service's
 *   "handled" guard so the same app can be paused again next time (NFR-3).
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
        promise.resolve(true)
    }

    @ReactMethod
    fun getInstalledApps(promise: Promise) {
        try {
            val pm = reactContext.packageManager
            val apps = pm.getInstalledApplications(PackageManager.GET_META_DATA)
            val list: WritableArray = Arguments.createArray()
            for (ai: ApplicationInfo in apps) {
                if (ai.packageName == reactContext.packageName) continue
                val map: WritableMap = Arguments.createMap()
                map.putString("appId", ai.packageName)
                map.putString("displayName", pm.getApplicationLabel(ai).toString())
                map.putString("iconUri", iconDataUri(pm, ai))
                list.pushMap(map)
            }
            promise.resolve(list)
        } catch (e: Exception) {
            promise.reject("LIST_ERROR", e)
        }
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
        // Allow the same app to be paused again next time it's opened.
        PauseAccessibilityService.lastHandled = null
        PauseOverlayActivity.current?.finishOverlay(goHome)
    }

    private fun iconDataUri(pm: PackageManager, ai: ApplicationInfo): String? {
        return try {
            val drawable = pm.getApplicationIcon(ai)
            val bmp = drawableToBitmap(drawable)
            val baos = ByteArrayOutputStream()
            bmp.compress(Bitmap.CompressFormat.PNG, 100, baos)
            bmp.recycle()
            val enc = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
            "data:image/png;base64,$enc"
        } catch (e: Exception) {
            null
        }
    }

    /** Always returns a software bitmap (capped at 96px) so it compresses safely. */
    private fun drawableToBitmap(drawable: Drawable): Bitmap {
        val rawW = if (drawable.intrinsicWidth > 0) drawable.intrinsicWidth else 96
        val rawH = if (drawable.intrinsicHeight > 0) drawable.intrinsicHeight else 96
        val maxDim = 96
        val scale = minOf(1.0, maxDim.toDouble() / maxOf(rawW, rawH).toDouble())
        val w = maxOf(1, (rawW * scale).toInt())
        val h = maxOf(1, (rawH * scale).toInt())
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        drawable.setBounds(0, 0, w, h)
        drawable.draw(canvas)
        return bmp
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
