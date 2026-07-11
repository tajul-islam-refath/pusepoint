package com.pausepoint

import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate

/**
 * Full-screen Activity shown over a watched app when the AccessibilityService
 * detects its launch. Renders the same RN bundle as MainActivity; initialProps
 * tell JS to open the pause screen for the target app (SRS §3.1). On proceed we
 * finish() and the target app resumes; on turn-back we send the user home.
 */
class PauseOverlayActivity : ReactActivity() {

    override fun getMainComponentName(): String = "Pausepoint"

    override fun createReactActivityDelegate(): ReactActivityDelegate {
        return object : ReactActivityDelegate(this, mainComponentName) {
            override fun getLaunchOptions(): Bundle =
                Bundle().apply {
                    putString("screen", "pause")
                    val pkg = intent.getStringExtra("targetPackage")
                    putString("appId", pkg)
                    putString("appName", labelForPackage(pkg))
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
