import { formatVietnameseToEn, priceNumberToString, stringtifyQuery } from '../src/utils/format';

jest.mock('react-native', () => ({ NativeModules: {}, Platform: { OS: 'android' } }));

describe('utils/format', () => {
  it('stringtifyQuery bỏ giá trị rỗng', () => {
    expect(stringtifyQuery({ a: 1, b: '', c: null, d: 'x' })).toBe('a=1&d=x');
  });

  it('formatVietnameseToEn bỏ dấu', () => {
    expect(formatVietnameseToEn('Đường Việt Nam')).toBe('duong viet nam');
  });

  it('priceNumberToString format VNĐ', () => {
    expect(priceNumberToString(1000000)).toBe('1.000.000đ');
  });
});
