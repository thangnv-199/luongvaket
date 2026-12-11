# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tổng quan

**Lương & Két** (tên kỹ thuật `LuongKet`) là app mobile React Native 0.88 (New Architecture, React 19) + TypeScript, khởi tạo theo skill `react-native-feature-architecture` (kiến trúc feature folder, styled-components). Khi viết code mới, làm theo quy ước của skill đó; phân vân thì xem feature mẫu `src/features/Example`.

**Stack hiện tại** (nâng cấp 11/2026, skill đã cập nhật theo):
- `@tanstack/react-query` v5 thay react-query v3: `useMutation({ mutationFn })`, mutation dùng `isPending`, `invalidateQueries({ queryKey })`, infinite query cần `initialPageParam`, `gcTime` thay `cacheTime`.
- `jotai` thay Recoil: atom ở `<Feature>.atom.ts` (`atom<T>(default)`), cập nhật kiểu immer qua `src/hooks/useAtomImmerState.ts`.
- UI dùng **gluestack-ui** (NativeWind v4 / Tailwind 3) thay native-base. Component nằm ở `src/components/ui/<ten>` (code được copy vào dự án, sửa trực tiếp được), import `src/components/ui/button`... Style bằng `className` Tailwind (`bg-primary`, `text-muted-foreground`, `p-4`...).
  - Thêm component: `npx gluestack-ui add <ten> --path src/components/ui -y --use-yarn`. CLI có thể ghi đè `babel.config.js` / `metro.config.js` / `tsconfig.json` / `App.tsx` và hạ version package: kiểm tra lại sau khi chạy.
  - Màu token Tailwind ở `src/components/ui/gluestack-ui-provider/config.ts` (khối `light` + `dark`), màu dạng giá trị (icon, tab bar, styled-components `props.theme.XXX`, `useAppTheme()`) ở `src/configs/theme.light.ts` + `theme.dark.ts` (cùng tên biến, thiếu key là lỗi typecheck): đổi/thêm màu thì sửa cả 4 chỗ. Màu giống nhau ở 2 chế độ (`WHITE`, `BLACK`...) để ở `theme.common.ts` (gộp sẵn vào cả 2 bảng màu).
  - **Dark mode**: `themeModeAtom` (`light`/`dark`/`system`) ở `src/configs/theme.ts`, lưu ở storage native đọc đồng bộ (`src/utils/themeModeStorage.ts`: iOS `Settings`/UserDefaults, Android module `ThemeMode`/SharedPreferences) để native áp dụng trước khi JS chạy (Android `MainApplication.kt` + `UiModeManager.setApplicationNightMode` cho splash Android 12+, iOS `SceneDelegate.swift`), không nháy sáng; nền cửa sổ Android ở `res/values(-night)/colors.xml`; đọc/đổi bằng `useThemeMode()`, giao diện thực tế bằng `useColorSchemeApp()`. Nút chọn ở tab Hồ sơ (`features/Account/components/ThemeModeSelector`). Không hard-code màu (`theme.WHITE`, `bg-white`, `#fff`) cho nền/chữ: dùng `BACKGROUND_PRIMARY`/`TEXT_PRIMARY` hoặc class `bg-background`/`text-foreground`. Tailwind `darkMode: 'class'`.
  - **Tông màu**: chủ đạo vàng (`PRIMARY` sáng `#B87D00` đậm để đủ tương phản trên nền trắng, tối `#F5B400`), chữ/spinner trên nền vàng dùng `PRIMARY_FOREGROUND` (tối), không dùng trắng. Trung tính xám ấm (`GRAY_1/2/3`, `PRIMARY_SOFT`, `LINER`; Tailwind `warm-gray-*`, `primary-soft`), nền tối `#141311`.
  - Alias `@/` = `src/` (component gluestack import nhau qua `@/components/ui/...`).
  - `react-aria`/`react-stately` ghim qua `resolutions`; gluestack import các package con `@react-aria/*`, `@react-stately/*` nên chúng được khai báo trực tiếp trong dependencies — đừng xoá.
- Icon: `@react-native-vector-icons/ionicons`, `@react-native-vector-icons/material-design-icons` (bọc ở `src/components/Icons`), font tự load nên không cần khai báo trong gradle/Info.plist.
- **Logo** (két vàng trên nền xanh đêm): nguồn `design/logo/logo.svg`; Android adaptive icon `res/mipmap-anydpi-v26` + `drawable/ic_launcher_foreground.xml` / `ic_launcher_monochrome.xml` (themed icon Android 13+) + nền `values/ic_launcher_background.xml`; iOS `AppIcon.appiconset/AppIcon-1024.png` (một kích thước). Đổi logo: sửa hình trong `design/logo/gen_icon.py` rồi chạy lại script.
- **Splash** (`react-native-bootsplash`): logo két trên nền xanh đêm `#14304F`, giống nhau ở sáng/tối (launch screen iOS theo giao diện hệ thống, không theo chế độ chọn trong app). Native: `RNBootSplash.init` trong `MainActivity.kt`, `customize(_:)` trong `SceneDelegate.swift`, theme `BootTheme` (`styles.xml`), `ios/LuongKet/BootSplash.storyboard`. Ẩn bằng `baoXongKhoiDong()` (`src/utils/splash.ts`): chờ `NavigationContainer.onReady` + AppLock đọc xong trạng thái khoá, tối đa 5 giây. Sinh lại asset: lệnh ở cuối `design/logo/gen_icon.py` (CLI xoá comment `[luongket]` và định dạng lại `AndroidManifest.xml`, `styles.xml`, `colors.xml`, `Info.plist`: kiểm tra diff).
- Form dùng **react-hook-form** + Yup (`@hookform/resolvers/yup`) thay Formik (đã gỡ Formik, bỏ qua phần Formik trong skill): `useForm<T>({ defaultValues, resolver: yupResolver(schema), mode: 'onTouched' })`, schema khai báo `Yup.ObjectSchema<T>`. Ô nhập text dùng `src/components/FormInput` (`control`, `name`, `label`, `isRequired`, `formatValue`); input khác bọc `Controller`. Nút submit: `onPress={() => onSubmit()}` (truyền thẳng `handleSubmit(...)` lỗi kiểu event RN). Mẫu: `features/Account/screens/PersonalInfo`.
- **Khoá app bằng vân tay** (`src/features/AppLock`, bật/tắt ở tab Tài khoản): dùng `react-native-keychain` (giá trị đánh dấu có `accessControl` `BIOMETRY_ANY_OR_DEVICE_PASSCODE`, đọc lại => hệ thống hiện hộp thoại vân tay/Face ID, cho dùng mã PIN máy thay thế). `AppLockGate` bọc app ở `src/Main.tsx`, khoá khi mở app và khi rời app quá thời gian tự khoá (`thoiGianTuKhoaAtom`: ngay / 30 giây / 5 phút, chọn ở tab Tài khoản). Mở màn hệ thống (chọn/lưu file) thì bọc `chayKhongTuKhoa()` để không bị khoá khi quay về. Che nội dung ở danh sách app đang mở: `src/utils/privacyScreen.ts` (Android module `PrivacyScreen`: FLAG_SECURE, chặn cả chụp màn hình vì `setRecentsScreenshotEnabled` không che lúc vuốt thẳng sang Recents; iOS lớp che trong `SceneDelegate.swift`). Dev: `SKIP_APP_LOCK=true` trong `.env.development` để reload không phải xác thực (release luôn khoá). Test trên emulator Android: máy phải có PIN + vân tay (Settings), giả lập chạm cảm biến `adb -e emu finger touch 1` (số khác = vân tay sai); iOS simulator: Features → Face ID/Touch ID → Enrolled / Matching.
- **Danh mục đầu tư vàng, bạc, tiền số** (`src/features/Investment`, tab Đầu tư): code dùng chung, khác nhau qua cấu hình `ICauHinhDauTu` (`CAU_HINH_VANG` ở `Gold.enum.ts`, `CAU_HINH_BAC` ở `Silver.enum.ts`, `CAU_HINH_TIEN_SO` ở `Crypto.enum.ts`, gộp ở `CAU_HINH_DAU_TU` / `DS_LOAI_DAU_TU` trong `Investment.config.ts`): đơn vị (`dsDonVi`, phần tử đầu là đơn vị gốc, `heSo` = số đơn vị gốc / 1 đơn vị), sản phẩm (`maNguon` = mã ở nguồn giá), nguồn giá, mã giá thế giới (không có => ẩn khung thế giới), sản phẩm so chênh lệch, `tienTe` (vàng, bạc: đồng; tiền số: **USDT**, số thực), `soLeSoLuong`, cờ `donViTheoSanPham` / `motGia` / `choThemSanPham` / `choNhapTongTien` (tiền số). Định dạng tiền qua `formatTien` / `formatLaiLo` / `formatGia` / `formatDonGia` truyền `tienTe` (mặc định đồng). Cấu hình có sản phẩm tự thêm thì đọc qua hook `useCauHinh` (gộp bảng `san_pham_dau_tu`), đừng đọc thẳng `CAU_HINH_DAU_TU` khi cần `dsSanPham`. Màn hình `AssetPortfolio` / `AssetTransactionForm` / `AssetPriceForm` nhận param `loaiTaiSan`; tab Đầu tư có thẻ tổng tài sản (`gopTongDanhMuc`, tiền số quy ra đồng bằng `quyDoiTongDanhMuc` theo tỷ giá `USDT_VND`, thiếu thì tỷ giá USD Vietcombank) + mỗi loại 1 `PortfolioCard`. Thêm loại mới: enum `ELOAI_TAI_SAN`, file `<Loai>.enum.ts` (cấu hình) + `<Loai>.api.ts` (hàm lấy giá, đăng ký ở `CAP_NHAT_GIA` trong `Investment.query.ts`) + `utils/<loai>.ts` (đọc giá), thêm vào `CAU_HINH_DAU_TU` và `useDanhMuc` ở `index.tsx`. Bảng `giao_dich_dau_tu` (mua/bán, chung qua `loaiTaiSan` + `maSanPham`; số lượng, `donGia`, `phi` theo đơn vị gốc + tiền tệ của loại: vàng **chỉ**, bạc **lượng**, tiền số **coin** / USDT; `maSanPham` tiền số = id CoinGecko) + `gia_tai_san` (lịch sử giá, giá không đổi chỉ cập nhật `denLuc`; `phanTram24h` cho tiền số) + `san_pham_dau_tu` (coin tự thêm). Giá vàng: PNJ `edge-api.pnj.io/ecom-frontend/v1/get-gold-price?zone=00` (nghìn đ/chỉ). Giá bạc: HTML `giabac.phuquygroup.vn` (bảng `silver-price-table`, đ/lượng hoặc đ/kg, tên có ký tự HTML mã hoá, đọc ở `utils/silver.ts`). Giá tiền số: CoinGecko `api.coingecko.com/api/v3/simple/price` (USD coi = USDT, % 24h, lấy kèm `tether` theo VND làm tỷ giá `USDT_VND`), tìm coin `/search` (màn `CoinSearch`); API công khai giới hạn vài chục lần/phút nên chỉ lấy theo `THOI_GIAN_GIA_CU`. Gọi bằng `axios` thường (không qua axiosClient để không Toast mỗi lần lỗi); sản phẩm không có `maNguon` thì nhập giá tay. Giá thế giới (chỉ tham khảo, có lưu lịch sử ở `gia_tai_san` với `loaiTaiSan = 'the_gioi'`): XAU, XAG `api.gold-api.com/price/<ma>` + tỷ giá USD XML Vietcombank (VCB yêu cầu tối đa 1 lần / 5 phút, đừng giảm `THOI_GIAN_GIA_CU`), quy đổi theo `gramMoiDonViGoc` và so chênh lệch với giá bán ra `maSoSanh` (SJC / bạc Phú Quý 999). Định giá theo **giá mua vào** của tiệm, giá vốn bình quân gia quyền, bán vượt số đang giữ bị chặn (`soLuongBanVuot`). Hàm tính chung ở `utils/common.ts` (test `__tests__/investmentUtils.test.ts`). Ẩn/hiện số tiền dùng chung `hienLuongAtom` với tab Công việc.
- Secure storage dùng `react-native-keychain` (`src/utils/secureStorage.ts`).
- **Trợ giúp** (`src/features/Account`: màn `HelpCenter`, tab Tài khoản › Hỗ trợ): câu hỏi thường gặp `CAU_HOI_THUONG_GAP` ở `src/features/Account/services/Help.enum.ts`; luật đổi (giảm trừ, tỷ lệ, trần đóng...) thì sửa cả số liệu trong câu trả lời.
- **Thông tin ứng dụng** (màn `AppInfo`, tab Tài khoản › Hỗ trợ): lối vào `Changelog` (Có gì mới), `DataSources`, `PrivacyInfo`, góp ý qua email (`FEEDBACK_EMAIL` trong `.env.*`, trống => ẩn), thông tin kỹ thuật + nút chia sẻ (`utils/appInfo.ts`). Phát hành bản mới thì thêm phần tử vào đầu `LICH_SU_PHIEN_BAN` (`Help.enum.ts`, `phienBan` = `VERSION_NAME`): menu hiện nhãn "Mới" đến khi mở Có gì mới (`phienBanDaXemAtom`, `usePhienBanMoi`). Thêm nguồn giá hoặc đổi căn cứ pháp lý thì sửa `NGUON_DU_LIEU`; thêm kết nối mạng/thu thập dữ liệu thì sửa `QUYEN_RIENG_TU` (`AppInfo.enum.ts`).
- **Dữ liệu người dùng lưu cục bộ bằng SQLite** (`@op-engineering/op-sqlite`, app chạy local, không có backend cho dữ liệu này): `src/configs/database.ts` (`db`, `queryRows<T>()`). Bảng tạo qua mảng `MIGRATIONS` (version ở `PRAGMA user_version`, chạy ở `src/Main.tsx` trước khi render): chỉ thêm phần tử mới vào cuối, không sửa phần tử cũ. Feature gọi SQLite trong `services/<Feature>.api.ts` thay axios, `.query.ts`/`.mutation.ts` giữ nguyên (ghi xong `invalidateQueries`). Gỡ app là mất dữ liệu.
- Font **Lexend** (Regular/Medium/SemiBold/Bold) cho toàn app: dùng `fontFamily: 'Lexend'` + `fontWeight` (`src/configs/fonts.ts`); Tailwind `font-sans/body/heading` = Lexend. Android: `res/font/lexend.xml` + `ReactFontManager` trong `MainApplication.kt`; iOS: `ios/LuongKet/Fonts` + `UIAppFonts`. Thêm độ đậm mới phải sửa cả 2 nền tảng và build lại native.
- SVG từ Figma: lưu ở `src/assets/svgs`, import như component. `.svgrrc` bỏ `style`/`overflow`/`preserveAspectRatio` trên thẻ gốc (Figma xuất `display: block` / `preserveAspectRatio="none"` làm react-native-svg Android không vẽ) và đổi màu `#7A8A99`/`#217CD9` → prop `color`, `#46B649` → prop `accentColor`. Sửa `.svgrrc` phải `yarn start --reset-cache`.
- Đã gỡ i18n (i18next/react-i18next, `src/i18n`, chọn ngôn ngữ): bỏ qua các phần i18n trong skill.
- iOS là Swift (`AppDelegate.swift` + `SceneDelegate.swift`).
- Hermes không hỗ trợ regex flag `v`: giữ `query-string` ở 9.x (v10 dùng `/.../gv` → `SyntaxError: Invalid regular expression: Invalid flags` lúc chạy). Nâng cấp package JS thì kiểm tra bằng `node_modules/hermes-compiler/hermesc/linux64-bin/hermesc -emit-binary -out /tmp/x.hbc <bundle>`.

Tên biến, field API, comment phần lớn bằng tiếng Việt không dấu (vd. `tenDangNhap`, `trangThai`) — giữ nguyên quy ước này.

App không có backend riêng và không có đăng nhập (đã gỡ feature Login, token, `ProtectedScreen`).

## Lệnh thường dùng

```bash
yarn start                 # Metro bundler
yarn android:dev           # Android flavor development (cũng có android:stag, android:prod)
yarn android:build:dev     # build APK release (cũng có :stag, :prod)
yarn ios
yarn pod:install
yarn typecheck             # tsc --noEmit
yarn test                  # jest
yarn format                # prettier
```

- Node >= 22.11, Android cần JDK 17+ (Gradle 9.4, AGP 9), compileSdk 37, NDK 27.1.12297006. `run-android` có thể báo `Activity class ... does not exist` vì applicationId theo flavor có hậu tố (`.development`, `.staging`): mở app bằng `adb shell am start -n <applicationId>/<namespace>.MainActivity`.

## Biến môi trường

- `.env.development` (debug) / `.env.production` (release), không commit; mẫu ở `.env.example`.
- JS đọc qua `process.env.XXX` (babel plugin `react-native-dotenv`, chọn file theo NODE_ENV). Biến mới: thêm vào `.env.example` và `src/types/env.d.ts`. Đổi `.env` cần chạy `yarn start --reset-cache`.
- Android gradle đọc `VERSION_NAME`, `VERSION_CODE` qua `react-native-config` theo build variant.

## Kiến trúc

- `src/Main.tsx`: cây provider (Jotai → React Query → styled-components theme → SafeArea → GluestackUIProvider → ErrorBoundary → NavigationContainer có deep link). `src/App.tsx`: một root stack duy nhất.
- Màn hình khai báo dạng mảng `RootScreenConfig[]` trong `src/screens/<Group>Screen.tsx`, gộp ở `src/screens/RootStackScreens.tsx`. Thêm màn hình: `SCREENS_NAME` (`src/constants/screenName.ts`) + `RootStackParamList` (`src/configs/navigation.ts`) + mảng screen config.
- Feature: `src/features/<Feature>/` gồm `screens/`, `components/`, `hooks/`, `utils/`, `services/` (`<Feature>.api.ts`, `.query.ts`, `.mutation.ts`, `.type.ts`, `.enum.ts`, `.atom.ts`, `index.ts`).
- API (`src/configs/axios.ts`, không có baseURL vì app không có backend riêng, gọi API bên thứ 3 bằng URL đầy đủ): mọi method trả thẳng body `response.data`; lỗi tự hiện Toast.
- QueryClient: `staleTime: Infinity`, không tự refetch — dùng `useRefreshQueryOnScreenFocus` / `invalidateQueries`.
- Không dùng i18n: app chỉ có tiếng Việt, viết chuỗi hiển thị trực tiếp trong code (không tạo `src/i18n`, không cài i18next).
- Deep link `luongket://` (`src/configs/linking.ts`).
- Định danh: applicationId + package Kotlin (`namespace`) Android, bundle id iOS đều là `com.luongket` (flavor thêm `.development`, `.staging`); project/target/scheme Xcode và module AppRegistry `LuongKet`; key storage, tag comment native dùng tiền tố `luongket_` / `[luongket]`.

## Code style

Prettier (`.prettierrc.json`): single quote, `printWidth: 100`, `trailingComma: es5`. TypeScript strict (`noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`). Import dùng alias `src/...`.
