import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import RNBootSplash
import UIKit

class SceneDelegate: RCTDefaultReactNativeFactoryDelegate, UIWindowSceneDelegate {
  var window: UIWindow?
  var reactNativeFactory: RCTReactNativeFactory?
  /// [luongket] Lớp che nội dung khi app không active (danh sách app đang mở)
  private var privacyView: UIView?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene else {
      return
    }

    dependencyProvider = RCTAppDependencyProvider()
    reactNativeFactory = RCTReactNativeFactory(delegate: self)
    window = UIWindow(windowScene: windowScene)

    // [luongket] Áp dụng chế độ sáng/tối đã lưu (src/utils/themeModeStorage.ts, Settings => UserDefaults)
    // trước khi JS chạy => không bị nháy sáng
    switch UserDefaults.standard.string(forKey: "luongket_theme_mode") {
    case "light": window?.overrideUserInterfaceStyle = .light
    case "dark": window?.overrideUserInterfaceStyle = .dark
    default: break
    }
    
    #if DEBUG
    let devMenuConfiguration = RCTDevMenuConfiguration(
      devMenuEnabled: true,
      shakeGestureEnabled: true,
      keyboardShortcutsEnabled: true
    )
    reactNativeFactory?.devMenuConfiguration = devMenuConfiguration
    #endif
    
    reactNativeFactory?.startReactNative(
      withModuleName: "LuongKet",
      in: window,
      connectionOptions: connectionOptions
    )

   
  }

  // [luongket] Splash (react-native-bootsplash): giữ đến khi JS gọi BootSplash.hide() (src/utils/splash.ts)
  override func customize(_ rootView: RCTRootView) {
    super.customize(rootView)
    RNBootSplash.initWithStoryboard("BootSplash", rootView: rootView)
  }

  // [luongket] Che nội dung app ở danh sách app đang mở nếu đã bật (src/utils/privacyScreen.ts,
  // Settings => UserDefaults). Ảnh chụp cho app switcher lấy sau khi app không còn active
  func sceneWillResignActive(_ scene: UIScene) {
    guard UserDefaults.standard.bool(forKey: "luongket_che_noi_dung"),
      let window = window, privacyView == nil
    else { return }

    let view = UIView(frame: window.bounds)
    view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    view.backgroundColor = .systemBackground
    let icon = UIImageView(image: UIImage(systemName: "lock.fill"))
    icon.tintColor = .secondaryLabel
    icon.contentMode = .scaleAspectFit
    icon.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(icon)
    NSLayoutConstraint.activate([
      icon.centerXAnchor.constraint(equalTo: view.centerXAnchor),
      icon.centerYAnchor.constraint(equalTo: view.centerYAnchor),
      icon.widthAnchor.constraint(equalToConstant: 48),
      icon.heightAnchor.constraint(equalToConstant: 48),
    ])
    window.addSubview(view)
    privacyView = view
  }

  func sceneDidBecomeActive(_ scene: UIScene) {
    privacyView?.removeFromSuperview()
    privacyView = nil
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    RCTLinkingManager.scene(scene, openURLContexts: URLContexts)
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    RCTLinkingManager.scene(scene, continue: userActivity)
  }

  override func bundleURL() -> URL? {
    #if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
    #else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    #endif
  }
}
