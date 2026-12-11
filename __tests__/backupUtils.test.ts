import moment from 'moment';
import { ELOI_SAO_LUU } from '../src/features/Account/services/Backup.enum';
import type { INoiDungSaoLuu } from '../src/features/Account/services/Backup.type';
import {
  docFileSaoLuu,
  giaiMaFileSaoLuu,
  LoiSaoLuu,
  moTaLanSaoLuu,
  taoFileSaoLuu,
  tenFileSaoLuu,
  trangThaiSaoLuu,
} from '../src/features/Account/utils/backup';
import { base64SangBytes, bytesSangBase64 } from '../src/utils/base64';

const NOI_DUNG: INoiDungSaoLuu = {
  duLieu: {
    noi_lam_viec: [
      { id: 1, tenCongTy: 'Công ty Á', batDau: '2024-01', ketThuc: null },
      { id: 2, tenCongTy: 'B', batDau: '2022-01', ketThuc: '2023-12' },
    ],
    muc_luong: [{ id: 1, noiLamViecId: 1, tuThang: '2024-01', soTien: 30_000_000 }],
  },
  caiDat: { luongket_vung_luong: 2 },
};
const THONG_TIN = {
  taoLuc: '2026-12-10T08:00:00.000Z',
  phienBanApp: '1.0.0',
  phienBanDuLieu: 10,
  thietBi: 'Pixel 9',
};

const loiCua = async (fn: () => unknown) => {
  try {
    await fn();
  } catch (error) {
    return error instanceof LoiSaoLuu ? error.ma : error;
  }
  return null;
};

describe('features/Account/utils/backup', () => {
  it('base64 2 chiều', () => {
    [0, 1, 2, 3, 4, 5, 100].forEach((doDai) => {
      const bytes = Uint8Array.from({ length: doDai }, (_, i) => (i * 37) % 256);
      const chuoi = bytesSangBase64(bytes);
      expect(chuoi).toBe(Buffer.from(bytes).toString('base64'));
      expect(base64SangBytes(chuoi)).toEqual(bytes);
    });
  });

  it('không mật khẩu: đọc được thông tin + nội dung', async () => {
    const noiDungFile = await taoFileSaoLuu({ noiDung: NOI_DUNG, thongTin: THONG_TIN });
    const daDoc = docFileSaoLuu(noiDungFile, 10);
    expect(daDoc.coMatKhau).toBe(false);
    expect(daDoc.thongTin).toEqual({ ...THONG_TIN, soBanGhi: { noi_lam_viec: 2, muc_luong: 1 } });
    expect(await giaiMaFileSaoLuu(daDoc)).toEqual(NOI_DUNG);
  });

  it('toàn bộ ghi định dạng 1, một phần ghi định dạng 2 kèm dsNhom', async () => {
    const toanBo = JSON.parse(await taoFileSaoLuu({ noiDung: NOI_DUNG, thongTin: THONG_TIN }));
    expect(toanBo.phienBanDinhDang).toBe(1);
    expect(toanBo.thongTin.dsNhom).toBeUndefined();

    const noiDungFile = await taoFileSaoLuu({
      noiDung: NOI_DUNG,
      thongTin: { ...THONG_TIN, dsNhom: ['cong_viec'] },
      matKhau: 'matkhau123',
    });
    expect(JSON.parse(noiDungFile).phienBanDinhDang).toBe(2);
    const daDoc = docFileSaoLuu(noiDungFile, 10);
    expect(daDoc.thongTin.dsNhom).toEqual(['cong_viec']);
    expect(await giaiMaFileSaoLuu(daDoc, 'matkhau123')).toEqual(NOI_DUNG);
  });

  it('dsNhom không phải mảng => file không hợp lệ', async () => {
    const file = JSON.parse(await taoFileSaoLuu({ noiDung: NOI_DUNG, thongTin: THONG_TIN }));
    file.thongTin.dsNhom = 'cong_viec';
    expect(await loiCua(() => docFileSaoLuu(JSON.stringify(file), 10))).toBe(
      ELOI_SAO_LUU.KHONG_HOP_LE
    );
  });

  it('có mật khẩu: mã hoá, đúng mật khẩu mới giải được, sửa thông tin => lỗi', async () => {
    const noiDungFile = await taoFileSaoLuu({
      noiDung: NOI_DUNG,
      thongTin: THONG_TIN,
      matKhau: 'mật khẩu 123',
    });
    expect(noiDungFile).not.toContain('Công ty');
    const daDoc = docFileSaoLuu(noiDungFile, 10);
    expect(daDoc.coMatKhau).toBe(true);
    expect(daDoc.thongTin.soBanGhi).toEqual({ noi_lam_viec: 2, muc_luong: 1 });

    expect(await loiCua(() => giaiMaFileSaoLuu(daDoc))).toBe(ELOI_SAO_LUU.CAN_MAT_KHAU);
    expect(await loiCua(() => giaiMaFileSaoLuu(daDoc, 'sai'))).toBe(ELOI_SAO_LUU.SAI_MAT_KHAU);
    expect(await giaiMaFileSaoLuu(daDoc, 'mật khẩu 123')).toEqual(NOI_DUNG);

    const biSua = noiDungFile.replace('Pixel 9', 'iPhone');
    expect(await loiCua(() => giaiMaFileSaoLuu(docFileSaoLuu(biSua, 10), 'mật khẩu 123'))).toBe(
      ELOI_SAO_LUU.SAI_MAT_KHAU
    );
  }, 30_000);

  it('file sai định dạng / tạo từ app mới hơn', async () => {
    expect(await loiCua(() => docFileSaoLuu('không phải json', 10))).toBe(
      ELOI_SAO_LUU.KHONG_HOP_LE
    );
    expect(await loiCua(() => docFileSaoLuu('{"dinhDang":"khac"}', 10))).toBe(
      ELOI_SAO_LUU.KHONG_HOP_LE
    );
    const noiDungFile = await taoFileSaoLuu({ noiDung: NOI_DUNG, thongTin: THONG_TIN });
    expect(await loiCua(() => docFileSaoLuu(noiDungFile, 9))).toBe(ELOI_SAO_LUU.MOI_HON);
    // Bản sao lưu cũ hơn app: đọc được
    expect(docFileSaoLuu(noiDungFile, 12).thongTin.phienBanDuLieu).toBe(10);

    const hong = JSON.parse(noiDungFile);
    hong.duLieu.duLieu.noi_lam_viec = 'x';
    expect(await loiCua(() => giaiMaFileSaoLuu(docFileSaoLuu(JSON.stringify(hong), 10)))).toBe(
      ELOI_SAO_LUU.KHONG_HOP_LE
    );
  });

  it('tên file, nhắc sao lưu', () => {
    const homNay = moment('2026-12-10T09:00:00');
    expect(tenFileSaoLuu(homNay)).toBe('LuongKet_2026-12-10.luongket');
    expect(trangThaiSaoLuu(null, false, homNay)).toEqual({ soNgay: null, canNhac: false });
    expect(trangThaiSaoLuu(null, true, homNay)).toEqual({ soNgay: null, canNhac: true });
    expect(trangThaiSaoLuu('2026-11-10T23:00:00', true, homNay)).toEqual({
      soNgay: 30,
      canNhac: false,
    });
    expect(trangThaiSaoLuu('2026-11-09T08:00:00', true, homNay).canNhac).toBe(true);
    expect([null, 0, 1, 12].map(moTaLanSaoLuu)).toEqual([
      'Chưa sao lưu',
      'Hôm nay',
      'Hôm qua',
      '12 ngày trước',
    ]);
  });
});
