import 'styled-components/native';
import { AppColors } from '../configs/theme';

// props.theme trong styled-components = bảng màu (src/configs/theme.ts)
declare module 'styled-components/native' {
  export interface DefaultTheme extends AppColors {}
}
