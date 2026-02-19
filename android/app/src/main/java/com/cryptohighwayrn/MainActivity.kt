package com.pcs.cryptohighway

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import android.os.Bundle;

import com.unity3d.player.IUnityPlayerLifecycleEvents
import com.unity3d.player.UnityPlayer
import com.cryptohighwayrn.unity.UnityPlayerUtils
import android.content.Intent
import android.content.res.Configuration

class MainActivity : ReactActivity(), IUnityPlayerLifecycleEvents {
  private var mUnityPlayer: UnityPlayer? = null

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
    // Initialize UnityPlayer
    mUnityPlayer = UnityPlayer(this, this)
    UnityPlayerUtils.setUnityPlayer(mUnityPlayer)

    setTheme(R.style.AppTheme)
    super.onCreate(null) // React Native handles savedInstanceState
  }

  // IUnityPlayerLifecycleEvents implementation
  override fun onUnityPlayerUnloaded() {
    moveTaskToBack(true)
  }

  override fun onUnityPlayerQuitted() {
    // Process.killProcess(Process.myPid()) // Don't kill existing process
  }

  // Forward lifecycle events to UnityPlayer
  override fun onPause() {
    super.onPause()
    mUnityPlayer?.onPause()
  }

  override fun onResume() {
    super.onResume()
    mUnityPlayer?.onResume()
  }

  override fun onDestroy() {
    mUnityPlayer?.destroy()
    super.onDestroy()
  }

  override fun onLowMemory() {
    super.onLowMemory()
    mUnityPlayer?.lowMemory()
  }

  override fun onTrimMemory(level: Int) {
    super.onTrimMemory(level)
    if (level == android.content.ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL) {
      mUnityPlayer?.lowMemory()
    }
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    mUnityPlayer?.windowFocusChanged(hasFocus)
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    mUnityPlayer?.configurationChanged(newConfig)
  }
}
