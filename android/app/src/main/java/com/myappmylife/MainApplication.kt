package com.myappmylife

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.common.assets.ReactFontManager
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.myappmylife.privacyscreen.PrivacyScreenPackage
import com.myappmylife.thememode.ThemeModeModule
import com.myappmylife.thememode.ThemeModePackage

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
          add(ThemeModePackage()) // [myappmylife] Lưu chế độ sáng/tối (thememode/ThemeModeModule.kt)
          add(PrivacyScreenPackage()) // [myappmylife] Che nội dung ở Recents (privacyscreen/PrivacyScreenModule.kt)
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    // [myappmylife] Áp dụng chế độ sáng/tối đã lưu trước khi tạo Activity => nền cửa sổ đúng màu, không nháy sáng
    ThemeModeModule.applySavedThemeMode(this)
    // [myappmylife] Font Lexend (res/font/lexend.xml): JS dùng fontFamily 'Lexend' + fontWeight 400/500/600/700
    ReactFontManager.getInstance().addCustomFont(this, "Lexend", R.font.lexend)
    loadReactNative(this)
  }
}
