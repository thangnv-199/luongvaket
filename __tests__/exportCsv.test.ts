import moment from 'moment';
import { CAU_HINH_TIEN_SO } from 'src/features/Investment/services/Crypto.enum';
import { CAU_HINH_VANG, ELOAI_VANG } from 'src/features/Investment/services/Gold.enum';
import {
  CAU_HINH_DAU_TU,
  gopSanPhamThem,
} from 'src/features/Investment/services/Investment.config';
import { ELOAI_GIAO_DICH, ELOAI_TAI_SAN } from 'src/features/Investment/services/Investment.enum';
import type { IGiaoDichDauTu } from 'src/features/Investment/services/Investment.type';
import {
  COT_CSV_GIAO_DICH,
  taoCsvGiaoDich,
  tenFileCsvGiaoDich,
} from 'src/features/Investment/utils/exportCsv';
import { soCsv, taoCsv } from 'src/utils/csv';

describe('taoCsv', () => {
  it('có BOM, CRLF, bọc ngoặc kép khi cần', () => {
    const csv = taoCsv(
      ['A', 'B'],
      [
        ['x,y', 'nói "chào"'],
        ['dòng 1\ndòng 2', null],
        [' cách', 5],
      ]
    );
    expect(csv).toBe('﻿A,B\r\n"x,y","nói ""chào"""\r\n"dòng 1\ndòng 2",\r\n" cách",5\r\n');
  });
});

describe('soCsv', () => {
  it('bỏ số 0 thừa, dấu chấm thập phân, không phân cách hàng nghìn', () => {
    expect(soCsv(15600000, 0)).toBe('15600000');
    expect(soCsv(0.5, 4)).toBe('0.5');
    expect(soCsv(2, 4)).toBe('2');
    expect(soCsv(0.1 + 0.2, 8)).toBe('0.3');
    expect(soCsv(0.00001234, 8)).toBe('0.00001234');
    expect(soCsv(1234.5678, 0)).toBe('1235');
  });
});

describe('gopSanPhamThem', () => {
  it('chỉ gộp sản phẩm cùng loại, chưa có sẵn', () => {
    const cauHinh = gopSanPhamThem(CAU_HINH_TIEN_SO, [
      {
        loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
        ma: 'pepe',
        ten: 'Pepe',
        tenNgan: 'PEPE',
        maNguon: 'pepe',
      },
      { loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO, ma: 'bitcoin', ten: 'X', tenNgan: 'X', maNguon: null },
      { loaiTaiSan: ELOAI_TAI_SAN.VANG, ma: 'khac_vang', ten: 'Y', tenNgan: 'Y', maNguon: null },
    ]);
    expect(cauHinh.dsSanPham.length).toBe(CAU_HINH_TIEN_SO.dsSanPham.length + 1);
    expect(cauHinh.dsSanPham.find((item) => item.ma === 'bitcoin')?.ten).toBe('Bitcoin');
    expect(gopSanPhamThem(CAU_HINH_VANG, [])).toBe(CAU_HINH_VANG);
  });
});

describe('taoCsvGiaoDich', () => {
  const gd = (
    id: number,
    loaiTaiSan: ELOAI_TAI_SAN,
    maSanPham: string,
    loaiGiaoDich: ELOAI_GIAO_DICH,
    soLuong: number,
    donGia: number,
    phi: number,
    ngay: string,
    ghiChu: string | null = null
  ): IGiaoDichDauTu => ({
    id,
    loaiTaiSan,
    maSanPham,
    loaiGiaoDich,
    soLuong,
    donGia,
    phi,
    ngay,
    noiGiaoDich: null,
    ghiChu,
    taoLuc: '',
    capNhatLuc: '',
  });

  it('sắp theo danh mục rồi ngày, đơn vị + tiền tệ theo danh mục, thành tiền tính phí', () => {
    const csv = taoCsvGiaoDich(
      [
        gd(
          3,
          ELOAI_TAI_SAN.TIEN_SO,
          'bitcoin',
          ELOAI_GIAO_DICH.BAN,
          0.01,
          95000.5,
          1.2,
          '2026-03-01'
        ),
        gd(
          2,
          ELOAI_TAI_SAN.VANG,
          ELOAI_VANG.MIENG_SJC,
          ELOAI_GIAO_DICH.MUA,
          5,
          15600000,
          0,
          '2026-02-01',
          'Tết, lì xì'
        ),
        gd(
          1,
          ELOAI_TAI_SAN.VANG,
          ELOAI_VANG.NHAN_9999,
          ELOAI_GIAO_DICH.MUA,
          0.5,
          14000000,
          50000,
          '2026-01-15'
        ),
        gd(
          4,
          ELOAI_TAI_SAN.TIEN_SO,
          'coin-la',
          ELOAI_GIAO_DICH.MUA,
          1000,
          0.00001234,
          0,
          '2026-01-01'
        ),
        gd(5, ELOAI_TAI_SAN.THE_GIOI, 'xau_usd', ELOAI_GIAO_DICH.MUA, 1, 1, 0, '2026-01-01'),
      ],
      CAU_HINH_DAU_TU
    );
    const dong = csv.replace('﻿', '').trimEnd().split('\r\n');
    expect(dong[0]).toBe(COT_CSV_GIAO_DICH.join(','));
    expect(dong.slice(1)).toEqual([
      '2026-01-15,Vàng,nhan_9999,Nhẫn trơn 999.9,Mua,0.5,chỉ,14000000,50000,7050000,VND,,',
      '2026-02-01,Vàng,vang_mieng_sjc,Vàng miếng SJC 999.9,Mua,5,chỉ,15600000,0,78000000,VND,,"Tết, lì xì"',
      '2026-01-01,Tiền số,coin-la,coin-la,Mua,1000,coin-la,0.00001234,0,0.01234,USDT,,',
      '2026-03-01,Tiền số,bitcoin,Bitcoin,Bán,0.01,BTC,95000.5,1.2,948.805,USDT,,',
    ]);
  });
});

describe('tenFileCsvGiaoDich', () => {
  it('có loại khi xuất 1 danh mục', () => {
    const luc = moment('2026-12-11');
    expect(tenFileCsvGiaoDich(undefined, luc)).toBe('luongket_giao_dich_2026-12-11.csv');
    expect(tenFileCsvGiaoDich(ELOAI_TAI_SAN.VANG, luc)).toBe(
      'luongket_giao_dich_vang_2026-12-11.csv'
    );
  });
});
