// .svg import như component (react-native-svg-transformer).
// Màu trong file svg được thay bằng prop theo .svgrrc: #7A8A99/#217CD9 -> color, #46B649 -> accentColor
declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps & { accentColor?: string }>;
  export default content;
}

declare module '*.png' {
  const value: number;
  export default value;
}

declare module '*.jpg' {
  const value: number;
  export default value;
}

// Locale của moment không có file .d.ts (TS 6 kiểm tra cả side-effect import)
declare module 'moment/locale/*';

// File .css (NativeWind global.css) chỉ import để lấy side-effect
declare module '*.css';
