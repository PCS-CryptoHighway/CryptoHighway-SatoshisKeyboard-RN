package com.pcs.cryptohighway

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import android.os.Bundle
import android.graphics.Color
import android.view.View
import android.view.WindowManager
import android.content.res.Configuration

// Unity build yok — IUnityPlayerLifecycleEvents implement edilmiyor.
// unityLibrary klasörü eklendiğinde src/unity/java/MainActivity.kt devreye girer.
class MainActivity : ReactActivity() {

  override fun getMainComponentName(): String = "CryptoHighway"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
    setTheme(R.style.AppTheme)
    super.onCreate(null)
    enforceStatusBarConfig()
  }

  override fun onResume() {
    super.onResume()
    enforceStatusBarConfig()
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) {
      enforceStatusBarConfig()
    }
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
  }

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
