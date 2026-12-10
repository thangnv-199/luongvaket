package com.myappmylife.privacyscreen

import android.app.Activity
import android.content.Context
import android.os.Build
import android.view.WindowManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * [myappmylife] Che nội dung app ở danh sách app đang mở (Recents) để người khác không thấy lương.
 * Lưu bật/tắt vào SharedPreferences, áp dụng ở MainActivity.onCreate và ngay khi đổi.
 * Dùng FLAG_SECURE (đồng thời chặn chụp/quay màn hình): setRecentsScreenshotEnabled(false) của
 * Android 13+ chỉ ẩn ảnh lưu sẵn, vuốt thẳng từ app sang Recents vẫn thấy nội dung đang chạy.
 * JS: src/utils/privacyScreen.ts
 */
class PrivacyScreenModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  /** Đọc đồng bộ để JS có giá trị ngay ở lần render đầu */
  @ReactMethod(isBlockingSynchronousMethod = true)
  fun isEnabled(): Boolean = getSaved(reactApplicationContext)

  @ReactMethod
  fun setEnabled(enabled: Boolean) {
    reactApplicationContext
        .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        .edit()
        .putBoolean(KEY_CHE_NOI_DUNG, enabled)
        .apply()
    val activity = reactApplicationContext.currentActivity ?: return
    activity.runOnUiThread { apply(activity, enabled) }
  }

  companion object {
    const val NAME = "PrivacyScreen"
    private const val PREFS_NAME = "myappmylife_settings"
    private const val KEY_CHE_NOI_DUNG = "myappmylife_che_noi_dung"

    fun getSaved(context: Context): Boolean =
        context
            .getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getBoolean(KEY_CHE_NOI_DUNG, false)

    /** Gọi trong MainActivity.onCreate */
    fun applySaved(activity: Activity) = apply(activity, getSaved(activity))

    private fun apply(activity: Activity, enabled: Boolean) {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        activity.setRecentsScreenshotEnabled(!enabled)
      }
      // Che cả lúc vuốt thẳng từ app sang Recents
      if (enabled) {
        activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
      } else {
        activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
      }
    }
  }
}
