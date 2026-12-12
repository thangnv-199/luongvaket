import { ELOAI_VANG, CAU_HINH_VANG } from '../src/features/Investment/services/Gold.enum';
import { ELOAI_GIAO_DICH, ETIEN_TE } from '../src/features/Investment/services/Investment.enum';
import type { IGiaoDichDauTu } from '../src/features/Investment/services/Investment.type';
import { ELOAI_THU_NHAP_KHAC } from '../src/features/Work/services/Income.enum';
import type { INoiLamViec } from '../src/features/Work/services/Work.type';
import { formatLucThem, taoHoatDongGanDay } from '../src/features/Home/utils/hoatDong';

const giaoDich = (
  id: number,
  taoLuc: string,
  loaiGiaoDich = ELOAI_GIAO_DICH.MUA
): IGiaoDichDauTu => ({
  id,
  loaiTaiSan: CAU_HINH_VANG.loaiTaiSan as IGiaoDichDauTu['loaiTaiSan'],
  maSanPham: ELOAI_VANG.NHAN_9999,
  loaiGiaoDich,
  soLuong: 2,
  donGia: 10_000_000,
  phi: 100_000,
  ngay: '2026-12-01',
  noiGiaoDich: null,
  ghiChu: null,
  taoLuc,
  capNhatLuc: taoLuc,
});

const noiLamViec: INoiLamViec = {
  id: 1,
  tenCongTy: 'Kan',
  chucDanh: 'Dev',
  hinhThuc: null,
  diaDiem: null,
  vungLuong: null,
  batDau: '2026-01',
  ketThuc: null,
  moTa: null,
  ghiChu: null,
  taoLuc: '2026-01-05 02:00:00',
  capNhatLuc: '',
};

describe('hoạt động gần đây', () => {
  it('mới thêm trước, gộp giao dịch nhập cùng lúc, tối đa 5', () => {
    const ds = taoHoatDongGanDay({
      dsGiaoDich: [
        {
          cauHinh: CAU_HINH_VANG,
          ds: [
            giaoDich(1, '2026-12-10 03:00:00'),
            giaoDich(2, '2026-12-11 03:00:00', ELOAI_GIAO_DICH.BAN),
            // 3 giao dịch thêm cùng lúc => nhập từ file
            giaoDich(3, '2026-12-09 03:00:00'),
            giaoDich(4, '2026-12-09 03:00:00'),
            giaoDich(5, '2026-12-09 03:00:00'),
          ],
        },
      ],
      dsNoiLamViec: [noiLamViec],
      dsLuong: [
        {
          id: 1,
          noiLamViecId: 1,
          tuThang: '2026-07',
          soTien: 30_000_000,
          ghiChu: null,
          taoLuc: '2026-12-12 01:00:00',
        },
      ],
      dsThuNhapKhac: [
        {
          id: 1,
          thang: '2026-11',
          soTien: 5_000_000,
          loai: ELOAI_THU_NHAP_KHAC.THUONG,
          noiLamViecId: 1,
          ghiChu: null,
          taoLuc: '2026-12-08 01:00:00',
          capNhatLuc: '',
        },
      ],
      dsMocTuThem: [],
    });

    expect(ds.map((item) => item.loai)).toEqual([
      'muc_luong',
      'ban',
      'mua',
      'nhap_giao_dich',
      'thu_nhap_khac',
    ]);
    expect(ds[0]).toMatchObject({
      tieuDe: 'Mức lương',
      moTa: 'Kan · từ 07/2026',
      soTien: { giaTri: 30_000_000, tienTe: ETIEN_TE.VND },
      dich: { manHinh: 'mucLuong', noiLamViecId: 1, mucLuongId: 1 },
    });
    // Bán: thành tiền trừ phí; mua: cộng phí
    expect(ds[1].soTien?.giaTri).toBe(19_900_000);
    expect(ds[2].soTien?.giaTri).toBe(20_100_000);
    expect(ds[1].moTa).toContain('01/12/2026');
    expect(ds[3]).toMatchObject({
      tieuDe: 'Nhập 3 giao dịch vàng',
      dich: { manHinh: 'danhMuc' },
    });
  });

  it('lúc thêm', () => {
    const bayGio = new Date('2026-12-12T14:00:00Z');
    expect(formatLucThem('2026-12-12 13:59:30', bayGio)).toBe('Vừa xong');
    expect(formatLucThem('2026-12-12 13:15:00', bayGio)).toBe('45 phút trước');
    expect(formatLucThem('2026-12-01 01:00:00', bayGio)).toMatch(/^01\/12\/2026$/);
    expect(formatLucThem('abc', bayGio)).toBe('');
  });
});
