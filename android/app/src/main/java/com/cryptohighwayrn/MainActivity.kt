package com.pcs.cryptohighway

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import android.os.Bundle
import android.graphics.Color
import android.view.View
import android.view.WindowManager

import com.unity3d.player.IUnityPlayerLifecycleEvents
import com.cryptohighwayrn.unity.UnityPlayerUtils
import android.content.res.Configuration

class MainActivity : ReactActivity(), IUnityPlayerLifecycleEvents {

  override fun getMainComponentName(): String = "CryptoHighway"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    setTheme(R.style.AppTheme)
    super.onCreate(null)
    enforceStatusBarConfig()
  }

  // IUnityPlayerLifecycleEvents implementation
  override fun onUnityPlayerUnloaded() {
    moveTaskToBack(true)
  }

  override fun onUnityPlayerQuitted() {
    // Process.killProcess(Process.myPid()) // Don't kill existing process
  }

  // Forward lifecycle events to UnityPlayer
  override fun onStart() {
    super.onStart()
    UnityPlayerUtils.getUnityPlayer()?.onStart()
  }

  override fun onStop() {
    UnityPlayerUtils.getUnityPlayer()?.onStop()
    super.onStop()
  }

  override fun onPause() {
    super.onPause()
    UnityPlayerUtils.getUnityPlayer()?.onPause()
  }

  override fun onResume() {
    super.onResume()
    if (UnityPlayerUtils.isUnityActive()) {
      UnityPlayerUtils.getUnityPlayer()?.onResume()
      UnityPlayerUtils.setUnityResumed(true)
      if (hasWindowFocus()) {
        UnityPlayerUtils.notifyUnityWindowFocus(this, true)
      }
      return
    }
    enforceStatusBarConfig()
  }

  override fun onDestroy() {
    UnityPlayerUtils.getUnityPlayer()?.destroy()
    UnityPlayerUtils.setUnityPlayer(null)
    super.onDestroy()
  }

  override fun onLowMemory() {
    super.onLowMemory()
    UnityPlayerUtils.getUnityPlayer()?.lowMemory()
  }

  override fun onTrimMemory(level: Int) {
    super.onTrimMemory(level)
    if (level == android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL) {
      UnityPlayerUtils.getUnityPlayer()?.lowMemory()
    }
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (UnityPlayerUtils.isUnityActive()) {
      if (hasFocus) {
        UnityPlayerUtils.notifyUnityWindowFocus(this, true)
      }
      return
    }
    if (hasFocus) {
      enforceStatusBarConfig()
    }
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    UnityPlayerUtils.getUnityPlayer()?.configurationChanged(newConfig)
  }

  /**
   * Set the translucent status bar layout that React Native expects.
   * Called in onCreate and after focus regain to undo Unity UI-flag changes.
   */
  @Suppress("DEPRECATION")
  private fun enforceStatusBarConfig() {
    window.apply {
      clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
      addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
      statusBarColor = Color.TRANSPARENT
      decorView.systemUiVisibility =
        View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
    }
  }
}
