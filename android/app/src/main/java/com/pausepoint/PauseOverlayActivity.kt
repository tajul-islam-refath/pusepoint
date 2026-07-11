package com.pausepoint

import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Bundle
import android.util.Base64
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import java.io.ByteArrayOutputStream

/**
 * Full-screen Activity shown over a watched app when the AccessibilityService
 * detects its launch. Renders the same RN bundle as MainActivity; initialProps
 * tell JS to open the pause screen for the target app (SRS §3.1). On proceed we
 * finish() and the target app resumes; on turn-back we send the user home.
 */
class PauseOverlayActivity : ReactActivity() {

    override fun getMainComponentName(): String = "pausepoint"

    override fun createReactActivityDelegate(): ReactActivityDelegate {
        return object : ReactActivityDelegate(this, mainComponentName) {
            override fun getLaunchOptions(): Bundle =
                Bundle().apply {
                    putString("screen", "pause")
                    val pkg = intent.getStringExtra("targetPackage")
                    putString("appId", pkg)
                    putString("appName", labelForPackage(pkg))
                    putString("iconUri", iconDataUri(pkg))
                    putInt("countdown", intent.getIntExtra("countdown", 10))
                }
        }
    }

    private fun labelForPackage(pkg: String?): String {
        if (pkg == null) return "this app"
        return try {
            val pm = packageManager
            pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString()
        } catch (e: Exception) {
            pkg
        }
    }

    /** Build a base64 icon data URI for the target app (mirrors PauseModule). */
    private fun iconDataUri(pkg: String?): String? {
        if (pkg == null) return null
        return try {
            val pm = packageManager
            val ai = pm.getApplicationInfo(pkg, 0)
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

    fun finishOverlay(goHome: Boolean) {
        if (goHome) {
            val home =
                Intent(Intent.ACTION_MAIN).apply {
                    addCategory(Intent.CATEGORY_HOME)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            startActivity(home)
        }
        finish()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        current = this
        super.onCreate(savedInstanceState)
    }

    override fun onDestroy() {
        current = null
        super.onDestroy()
    }

    companion object {
        var current: PauseOverlayActivity? = null
    }
}
