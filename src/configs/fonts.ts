/**
 * Font của app: Lexend (Google Fonts, giấy phép OFL) — 1 family, chọn độ đậm bằng fontWeight.
 * - iOS: file .ttf trong ios/MyAppMyLife/Fonts + UIAppFonts (Info.plist), iOS tự nhận theo tên family.
 * - Android: android/app/src/main/res/font/lexend.xml, đăng ký trong MainApplication (ReactFontManager).
 * - Tailwind/gluestack: font-sans / font-body / font-heading = Lexend (tailwind.config.js).
 * Có sẵn: 400 (Regular), 500 (Medium), 600 (SemiBold), 700 (Bold).
 */
export const FONT_FAMILY = 'Lexend';

export const FONT_WEIGHT = {
  REGULAR: '400',
  MEDIUM: '500',
  SEMI_BOLD: '600',
  BOLD: '700',
} as const;
