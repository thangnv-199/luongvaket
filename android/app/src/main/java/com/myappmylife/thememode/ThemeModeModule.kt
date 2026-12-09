package com.myappmylife.thememode

import android.app.UiModeManager
import android.content.Context
import android.os.Build
import androidx.appcompat.app.AppCompatDelegate
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * [myappmylife] Lưu chế độ giao diện (light | dark | system) vào SharedPreferences để native
 * áp dụng ngay khi mở app (MainApplication), trước khi JS chạy => không bị nháy sáng.
 * JS: src/utils/themeModeStorage.ts
 */
class ThemeModeModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  /** Đọc đồng bộ để JS có giá trị ngay ở lần render đầu */
  @ReactMethod(isBlockingSynchronousMethod = true)
  fun getThemeMode(): String = getSavedThemeMode(reactApplicationContext)

  @ReactMethod
  fun setThemeMode(mode: String) {
    reactApplicationContext
        .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putString(KEY_THEME_MODE, mode)
        .apply()
    setSystemAppNightMode(reactApplicationContext, mode)
  }

  companion object {
    const val NAME = "ThemeMode"
    private const val PREFS_NAME = "myappmylife_settings"
    private const val KEY_THEME_MODE = "myappmylife_theme_mode"

    fun getSavedThemeMode(context: Context): String =
        context
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_THEME_MODE, null) ?: "system"

    /** Gọi trong MainApplication.onCreate, trước khi Activity được tạo */
    fun applySavedThemeMode(context: Context) {
      val mode = getSavedThemeMode(context)
      AppCompatDelegate.setDefaultNightMode(
          when (mode) {
            "light" -> AppCompatDelegate.MODE_NIGHT_NO
            "dark" -> AppCompatDelegate.MODE_NIGHT_YES
            else -> AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM
          }
      )
      setSystemAppNightMode(context, mode)
    }

    /**
     * Android 12+: splash screen do launcher vẽ TRƯỚC khi app chạy, theo chế độ tối của hệ thống.
     * setApplicationNightMode được hệ thống lưu riêng cho app => splash lần mở sau đúng màu.
     */
    private fun setSystemAppNightMode(context: Context, mode: String) {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return
      val uiModeManager = context.getSystemService(UiModeManager::class.java) ?: return
      uiModeManager.setApplicationNightMode(
          when (mode) {
            "light" -> UiModeManager.MODE_NIGHT_NO
            "dark" -> UiModeManager.MODE_NIGHT_YES
            else -> UiModeManager.MODE_NIGHT_AUTO
          }
      )
    }
  }
}
