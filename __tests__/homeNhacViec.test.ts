import { EQUAN_HE_PHU_THUOC } from '../src/features/Salary/services/Dependent.enum';
import type { INguoiPhuThuoc } from '../src/features/Salary/services/Dependent.type';
import { nhacNguoiPhuThuoc, nhacTheBhyt, tuoiSinhNhat } from '../src/features/Home/utils/nhacViec';

const homNay = new Date(2026, 11, 12, 21, 0); // 12/12/2026

const nguoi = (
  id: number,
  quanHe: EQUAN_HE_PHU_THUOC,
  ngaySinh: string | null,
  tuThang: string,
  denThang: string | null
): INguoiPhuThuoc => ({
  id,
  hoTen: `Người ${id}`,
  quanHe,
  ngaySinh,
  maSoThue: null,
  tuThang,
  denThang,
  ghiChu: null,
  taoLuc: '',
  capNhatLuc: '',
});

describe('thẻ BHYT', () => {
  it('đã hết hạn / sắp hết hạn / còn xa / chưa nhập', () => {
    expect(nhacTheBhyt('2026-12-11', homNay)).toEqual({ daHetHan: true, conNgay: -1 });
    expect(nhacTheBhyt('2026-12-12', homNay)).toEqual({ daHetHan: false, conNgay: 0 });
    expect(nhacTheBhyt('2027-01-11', homNay)).toEqual({ daHetHan: false, conNgay: 30 });
    expect(nhacTheBhyt('2027-01-12', homNay)).toBeNull();
    expect(nhacTheBhyt(null, homNay)).toBeNull();
    expect(nhacTheBhyt('abc', homNay)).toBeNull();
  });
});

describe('người phụ thuộc', () => {
  it('sắp kết thúc giảm trừ (trong 2 tháng tới)', () => {
    const ds = [
      nguoi(1, EQUAN_HE_PHU_THUOC.CHA_ME, null, '2024-01', '2027-02'),
      nguoi(2, EQUAN_HE_PHU_THUOC.CHA_ME, null, '2024-01', '2027-03'), // còn xa
      nguoi(3, EQUAN_HE_PHU_THUOC.CHA_ME, null, '2024-01', '2026-11'), // đã kết thúc
      nguoi(4, EQUAN_HE_PHU_THUOC.CHA_ME, null, '2027-01', '2027-01'), // chưa bắt đầu
    ];
    expect(nhacNguoiPhuThuoc(ds, homNay).map((item) => [item.nguoi.id, item.loai])).toEqual([
      [1, 'ket_thuc'],
    ]);
  });

  it('con đủ 18 tuổi trong khoảng 2 tháng trước / sau, chưa nhập tháng kết thúc', () => {
    const ds = [
      nguoi(1, EQUAN_HE_PHU_THUOC.CON, '2009-02-20', '2020-01', null), // đủ 18 tháng 02/2027
      nguoi(2, EQUAN_HE_PHU_THUOC.CON, '2008-10-01', '2020-01', null), // đủ 18 tháng 10/2026
      nguoi(3, EQUAN_HE_PHU_THUOC.CON, '2008-09-01', '2020-01', null), // quá 3 tháng
      nguoi(4, EQUAN_HE_PHU_THUOC.CON, '2009-03-01', '2020-01', null), // còn 3 tháng
      nguoi(5, EQUAN_HE_PHU_THUOC.CHA_ME, '2009-01-01', '2020-01', null), // không phải con
      nguoi(6, EQUAN_HE_PHU_THUOC.CON, null, '2020-01', null), // không có ngày sinh
    ];
    expect(nhacNguoiPhuThuoc(ds, homNay)).toEqual([
      { nguoi: ds[0], loai: 'du_18', thang: '2027-02' },
      { nguoi: ds[1], loai: 'du_18', thang: '2026-10' },
    ]);
  });
});

describe('sinh nhật', () => {
  it('đúng ngày => tuổi', () => {
    expect(tuoiSinhNhat('1991-12-12', homNay)).toBe(35);
    expect(tuoiSinhNhat('1991-12-13', homNay)).toBeNull();
    expect(tuoiSinhNhat(null, homNay)).toBeNull();
    expect(tuoiSinhNhat('2026-12-12', homNay)).toBeNull(); // sinh hôm nay
  });

  it('sinh 29/02: năm không nhuận mừng 28/02', () => {
    expect(tuoiSinhNhat('2000-02-29', new Date(2027, 1, 28))).toBe(27);
    expect(tuoiSinhNhat('2000-02-29', new Date(2028, 1, 28))).toBeNull();
    expect(tuoiSinhNhat('2000-02-29', new Date(2028, 1, 29))).toBe(28);
  });
});
