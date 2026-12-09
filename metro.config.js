const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

const defaultConfig = getDefaultConfig(__dirname);
const { assetExts, sourceExts } = defaultConfig.resolver;

// Import file .svg như component (react-native-svg-transformer)
const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter((ext) => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
  },
};

// NativeWind (Tailwind) cho gluestack-ui: biên dịch src/global.css
module.exports = withNativeWind(mergeConfig(defaultConfig, config), {
  input: './src/global.css',
  inlineRem: 16,
});
