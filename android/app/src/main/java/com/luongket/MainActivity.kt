package com.luongket

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.luongket.privacyscreen.PrivacyScreenModule
import com.zoontek.rnbootsplash.RNBootSplash

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "LuongKet"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  // [rn-feature-architecture] react-native-screens: tránh crash khi Android khôi phục Activity
  override fun onCreate(savedInstanceState: Bundle?) {
    // [luongket] Splash (react-native-bootsplash): giữ đến khi JS gọi BootSplash.hide() (src/utils/splash.ts)
    RNBootSplash.init(this, R.style.BootTheme)
    super.onCreate(null)
    // [luongket] Che nội dung ở danh sách app đang mở nếu đã bật (tab Tài khoản)
    PrivacyScreenModule.applySaved(this)
  }
}
