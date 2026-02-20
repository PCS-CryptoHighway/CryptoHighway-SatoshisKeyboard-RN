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

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "CryptoHighway"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    setTheme(R.style.AppTheme)
    super.onCreate(null) // React Native handles savedInstanceState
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
    if (UnityPlayerUtils.isUnityViewAttached()) {
      UnityPlayerUtils.getUnityPlayer()?.onResume()
    }
    // Unity's onResume may alter system UI flags — revert immediately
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
    if (UnityPlayerUtils.isUnityViewAttached()) {
      UnityPlayerUtils.getUnityPlayer()?.windowFocusChanged(hasFocus)
    }
    // Unity's windowFocusChanged modifies system UI flags — revert immediately
    enforceStatusBarConfig()
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    UnityPlayerUtils.getUnityPlayer()?.configurationChanged(newConfig)
  }

  /**
   * Force the status bar configuration that React Native expects.
   * Unity's internal code sets SYSTEM_UI_FLAG_FULLSCREEN / IMMERSIVE flags
   * which shifts the entire RN layout down by the status bar height (~24dp).
   * This method reverts those flags every time Unity touches them.
   */
  @Suppress("DEPRECATION")
  private fun enforceStatusBarConfig() {
    window.apply {
      // Clear any fullscreen flags Unity may have added
      clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN)
      // Ensure translucent status bar (matches RN's StatusBar translucent prop)
      addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
      statusBarColor = Color.TRANSPARENT
      decorView.systemUiVisibility =
        View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
    }
  }
}
