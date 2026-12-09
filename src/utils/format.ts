import moment, { Moment } from 'moment';
import queryString from 'query-string';
import { DATE_FORMAT } from 'src/constants';

/**
 * @description Convert object thành query url (bỏ qua null/undefined/chuỗi rỗng)
 * @example {a: 1, b: 2} => a=1&b=2
 */
export const stringtifyQuery = (object: object) => {
  return queryString.stringify(object, { skipEmptyString: true, skipNull: true });
};

/** Convert object thành FormData (dùng cho API upload file) */
export const objectToFormData = (object: object) => {
  const formData = new FormData();

  for (const [key, value] of Object.entries(object)) {
    if (value === null || value === undefined) continue;

    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(key, item));
    } else {
      formData.append(key, value);
    }
  }

  return formData;
};

export const momentToString = (momentDate?: Moment | null, format = DATE_FORMAT) => {
  if (!momentDate) return undefined;
  return moment(momentDate).format(format);
};

export const stringToMoment = (string?: string | null, format = DATE_FORMAT) => {
  if (!string) return undefined;
  return moment(string, format);
};

/**
 * @description Bỏ dấu tiếng Việt, dùng khi tìm kiếm
 * @example Việt Nam => viet nam
 */
export const formatVietnameseToEn = (str: string) => {
  return str
    ?.toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd');
};

/**
 * @description Format số thành tiền VNĐ
 * @example 1000000 => 1.000.000đ
 */
export const priceNumberToString = (price?: number | string) => {
  if (!price || !Number(price)) return undefined;
  return (
    Math.floor(+price)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ'
  );
};

/**
 * @description Đổi số byte thành chuỗi dễ đọc
 * @example 100000 => 97.66 KB
 */
export const numberToBytes = (bytes?: number, decimals = 2) => {
  if (!bytes || !+bytes) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(Math.max(decimals, 0)))} ${sizes[i]}`;
};
