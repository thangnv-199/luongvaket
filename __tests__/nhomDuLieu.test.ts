import { readFileSync } from 'fs';
import { join } from 'path';
import { ASYNC_STORAGE_KEYS } from 'src/constants';
import {
  chuanHoaDsNhom,
  DS_NHOM_DU_LIEU,
  DS_NHOM_SAO_LUU,
  ENHOM_DU_LIEU,
  laChonHet,
  NHOM_DU_LIEU,
} from 'src/features/Account/services/Data.enum';

// Đọc tên bảng từ MIGRATIONS dạng văn bản (không nạp op-sqlite trong jest)
const dsBangMigration = () =>
  [
    ...readFileSync(join(__dirname, '../src/configs/database.ts'), 'utf8').matchAll(
      /^\s*`?CREATE TABLE (\w+)/gm
    ),
  ].map((item) => item[1]);

describe('NHOM_DU_LIEU', () => {
  it('mọi bảng trong MIGRATIONS thuộc đúng 1 nhóm xoá', () => {
    const dsBangNhom = DS_NHOM_DU_LIEU.flatMap((nhom) => NHOM_DU_LIEU[nhom].dsBang);
    const dsBang = dsBangMigration();
    expect(dsBang.length).toBeGreaterThan(10);
    expect([...dsBangNhom].sort()).toEqual([...dsBang].sort());
  });

  it('mọi key cài đặt có trong sao lưu đều thuộc 1 nhóm xoá', () => {
    const dsKeyNhom = DS_NHOM_DU_LIEU.flatMap((nhom) => NHOM_DU_LIEU[nhom].dsKey);
    [
      ASYNC_STORAGE_KEYS.HIEN_LUONG_MAC_DINH,
      ASYNC_STORAGE_KEYS.VUNG_LUONG,
      ASYNC_STORAGE_KEYS.TANG_LUONG_GIA_DINH,
      ASYNC_STORAGE_KEYS.VAN_DE_BHXH_DA_BO_QUA,
      ASYNC_STORAGE_KEYS.DANH_MUC_DAU_TU,
      ASYNC_STORAGE_KEYS.THU_TU_DANH_MUC_DAU_TU,
      ASYNC_STORAGE_KEYS.TRANG_CHU,
      ASYNC_STORAGE_KEYS.NGAY_NHAN_LUONG,
    ].forEach((key) => expect(dsKeyNhom).toContain(key));
  });

  it('chuanHoaDsNhom: bỏ giá trị lạ, không phải mảng => undefined', () => {
    expect(chuanHoaDsNhom(undefined)).toBeUndefined();
    expect(chuanHoaDsNhom(['dau_tu', 'la', 'bhxh'])).toEqual([
      ENHOM_DU_LIEU.BHXH,
      ENHOM_DU_LIEU.DAU_TU,
    ]);
  });

  it('laChonHet + sao lưu không có bản dự phòng', () => {
    expect(DS_NHOM_SAO_LUU).not.toContain(ENHOM_DU_LIEU.DU_PHONG);
    expect(laChonHet(DS_NHOM_SAO_LUU, DS_NHOM_SAO_LUU)).toBe(true);
    expect(laChonHet(DS_NHOM_SAO_LUU)).toBe(false);
  });
});
