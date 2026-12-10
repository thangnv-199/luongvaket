import { formatDungLuong } from 'src/features/Account/utils';

describe('formatDungLuong', () => {
  it('byte => đơn vị dễ đọc, dấu phẩy thập phân', () => {
    expect(formatDungLuong(0)).toBe('0 B');
    expect(formatDungLuong(512)).toBe('512 B');
    expect(formatDungLuong(1024)).toBe('1 KB');
    expect(formatDungLuong(12_595)).toBe('12,3 KB');
    expect(formatDungLuong(1.5 * 1024 * 1024)).toBe('1,5 MB');
    expect(formatDungLuong(3 * 1024 ** 4)).toBe('3072 GB');
  });

  it('số âm => 0 B', () => {
    expect(formatDungLuong(-5)).toBe('0 B');
  });
});
