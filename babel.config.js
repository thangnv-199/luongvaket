// Alias phải khai báo ở CẢ babel.config.js và tsconfig.json (paths)
module.exports = {
  // nativewind/babel: cho phép dùng className (Tailwind) trên component React Native
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
  env: {
    production: {
      plugins: ['transform-remove-console'], // Xoá console.* ở bản build release
    },
  },
  plugins: [
    // Đọc biến từ .env.development (dev) / .env.production (release) qua process.env.XXX
    ['module:react-native-dotenv', { moduleName: '@env', safe: false, allowUndefined: true }],
    [
      'module-resolver',
      {
        alias: {
          // '@/components/ui/...': component gluestack-ui (import nội bộ của gluestack dùng alias này)
          '@': './src',
          'tailwind.config': './tailwind.config.js',
          src: './src',
          assets: './src/assets',
          components: './src/components',
          configs: './src/configs',
          constants: './src/constants',
          features: './src/features',
          hooks: './src/hooks',
          screens: './src/screens',
          services: './src/services',
          utils: './src/utils',
        },
      },
    ],
    // Luôn để cuối cùng (reanimated 4: plugin nằm trong react-native-worklets)
    'react-native-worklets/plugin',
  ],
};
