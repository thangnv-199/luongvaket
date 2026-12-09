import * as COMMON_THEME from '../configs/theme.common';
import * as DARK_THEME from '../configs/theme.dark';
import * as LIGHT_THEME from '../configs/theme.light';
import * as ASYNC_STORAGE_KEYS from './asyncStorageKeys';
import * as PATTERNS from './patterns';
import * as SCREENS_NAME from './screenName';
import * as SECURE_STORAGE_KEYS from './secureStorageKeys';

export const APP_NAME = 'MyAppMyLife';

export const DATE_FORMAT = 'DD/MM/YYYY';
export const MONTH_FORMAT = 'MM/YYYY';
export const DATE_ISO_FORMAT = 'YYYY-MM-DD'; // ngày lưu SQLite
export const MONTH_ISO_FORMAT = 'YYYY-MM'; // tháng lưu SQLite
export const DATE_TIME_FORMAT = 'HH:mm DD/MM/YYYY';
export const DATE_TIME_SECOND_FORMAT = 'HH:mm:ss DD/MM/YYYY';
export const DEBOUNCE_TIME = 500;
export const PAGE_SIZE = 10;

export {
  ASYNC_STORAGE_KEYS,
  COMMON_THEME,
  DARK_THEME,
  LIGHT_THEME,
  PATTERNS,
  SCREENS_NAME,
  SECURE_STORAGE_KEYS,
};
