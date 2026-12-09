// Key lưu trong AsyncStorage (dữ liệu không nhạy cảm)
export const EXAMPLE_LAYOUT = 'myappmylife_example_layout';
// Chế độ giao diện: light | dark | system. Lưu ở storage native (src/utils/themeModeStorage.ts),
// KHÔNG phải AsyncStorage; native đọc cùng key này (MainApplication.kt/ThemeModeModule.kt, SceneDelegate.swift)
export const THEME_MODE = 'myappmylife_theme_mode';
