module.exports = {
  preset: '@react-native/jest-preset',
  // Thư viện ship ESM cần babel transform (thêm vào đây khi jest báo "Cannot use import statement")
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@react-native-vector-icons|@gluestack-ui|@legendapp|@expo|nativewind|react-native-css-interop|tailwind-variants|query-string|decode-uri-component|split-on-first|filter-obj|jotai|@noble)/)',
  ],
};
