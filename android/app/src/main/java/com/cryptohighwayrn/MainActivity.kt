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
    if (UnityPlayerUtils.isUnityViewAttached()) {
      UnityPlayerUtils.getUnityPlayer()?.onResume()
    }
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
    // NOTE: We intentionally do NOT forward windowFocusChanged to UnityPlayer.
    // Unity uses this callback to enter immersive/fullscreen mode, which
    // modifies system UI flags and shifts the entire React Native layout.
    // onResume/onPause already handle Unity's rendering lifecycle.
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    UnityPlayerUtils.getUnityPlayer()?.configurationChanged(newConfig)
  }

  /**
   * Set the translucent status bar layout that React Native expects.
   * Called once in onCreate. No longer needs to fight Unity because
   * we no longer call player.windowFocusChanged() anywhere.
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
