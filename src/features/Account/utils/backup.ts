import { gcm } from '@noble/ciphers/aes.js';
import { bytesToUtf8, randomBytes, utf8ToBytes } from '@noble/ciphers/utils.js';
import { scryptAsync } from '@noble/hashes/scrypt.js';
import moment from 'moment';
import { base64SangBytes, bytesSangBase64 } from 'src/utils/base64';
import {
  DINH_DANG_SAO_LUU,
  DUOI_FILE_SAO_LUU,
  ELOI_SAO_LUU,
  LOI_SAO_LUU_LABEL,
  PHIEN_BAN_DINH_DANG,
  PHIEN_BAN_DINH_DANG_TOAN_BO,
  SCRYPT_MAC_DINH,
  SO_NGAY_NHAC_SAO_LUU,
} from '../services/Backup.enum';
import type {
  IFileSaoLuu,
  IFileSaoLuuDaDoc,
  IMaHoaSaoLuu,
  INoiDungSaoLuu,
  IThongTinSaoLuu,
} from '../services/Backup.type';

/** Lỗi đọc file sao lưu, message là câu hiển thị cho người dùng */
export class LoiSaoLuu extends Error {
  constructor(public ma: ELOI_SAO_LUU) {
    super(LOI_SAO_LUU_LABEL[ma]);
  }
}

const laObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Khoá AES-256 từ mật khẩu (scrypt, chạy async để không đứng giao diện) */
const taoKhoa = (matKhau: string, salt: Uint8Array, thamSo: Pick<IMaHoaSaoLuu, 'N' | 'r' | 'p'>) =>
  scryptAsync(utf8ToBytes(matKhau.normalize('NFC')), salt, { ...thamSo, dkLen: 32 });

/** Phần thông tin chung được xác thực cùng bản mã (sửa thông tin => giải mã lỗi) */
const aadCua = (thongTin: IThongTinSaoLuu) => utf8ToBytes(JSON.stringify(thongTin));

/** Số dòng mỗi bảng */
export const demBanGhi = (duLieu: INoiDungSaoLuu['duLieu']) =>
  Object.fromEntries(Object.entries(duLieu).map(([bang, dsDong]) => [bang, dsDong.length]));

/**
 * Tạo nội dung file sao lưu (JSON). Có mật khẩu => dữ liệu + cài đặt mã hoá AES-256-GCM, khoá từ
 * mật khẩu bằng scrypt; phần thông tin chung (ngày tạo, thiết bị, số bản ghi) để rõ để xem trước
 * nhưng được xác thực cùng bản mã
 */
export const taoFileSaoLuu = async ({
  noiDung,
  thongTin,
  matKhau,
}: {
  noiDung: INoiDungSaoLuu;
  thongTin: Omit<IThongTinSaoLuu, 'soBanGhi'>;
  matKhau?: string | null;
}): Promise<string> => {
  const thongTinDu: IThongTinSaoLuu = { ...thongTin, soBanGhi: demBanGhi(noiDung.duLieu) };
  const file: IFileSaoLuu = {
    dinhDang: DINH_DANG_SAO_LUU,
    phienBanDinhDang: thongTinDu.dsNhom ? PHIEN_BAN_DINH_DANG : PHIEN_BAN_DINH_DANG_TOAN_BO,
    thongTin: thongTinDu,
    maHoa: null,
    duLieu: noiDung,
  };

  if (matKhau) {
    const salt = randomBytes(16);
    const nonce = randomBytes(12);
    const khoa = await taoKhoa(matKhau, salt, SCRYPT_MAC_DINH);
    const banMa = gcm(khoa, nonce, aadCua(thongTinDu)).encrypt(
      utf8ToBytes(JSON.stringify(noiDung))
    );
    file.maHoa = {
      thuatToan: 'AES-256-GCM',
      kdf: 'scrypt',
      ...SCRYPT_MAC_DINH,
      salt: bytesSangBase64(salt),
      nonce: bytesSangBase64(nonce),
    };
    file.duLieu = bytesSangBase64(banMa);
  }

  return JSON.stringify(file);
};

/**
 * Đọc phần đầu file sao lưu (chưa giải mã) để xem trước. Sai định dạng => KHONG_HOP_LE; tạo từ
 * app mới hơn (phiên bản dữ liệu / định dạng lớn hơn app hiện tại) => MOI_HON
 */
export const docFileSaoLuu = (noiDungFile: string, phienBanDuLieuApp: number): IFileSaoLuuDaDoc => {
  let file: unknown;
  try {
    file = JSON.parse(noiDungFile);
  } catch {
    throw new LoiSaoLuu(ELOI_SAO_LUU.KHONG_HOP_LE);
  }
  if (!laObject(file) || file.dinhDang !== DINH_DANG_SAO_LUU || !laObject(file.thongTin)) {
    throw new LoiSaoLuu(ELOI_SAO_LUU.KHONG_HOP_LE);
  }
  const thongTin = file.thongTin;
  if (
    typeof file.phienBanDinhDang !== 'number' ||
    typeof thongTin.taoLuc !== 'string' ||
    typeof thongTin.phienBanDuLieu !== 'number' ||
    !laObject(thongTin.soBanGhi) ||
    (thongTin.dsNhom !== undefined && !Array.isArray(thongTin.dsNhom))
  ) {
    throw new LoiSaoLuu(ELOI_SAO_LUU.KHONG_HOP_LE);
  }
  if (file.phienBanDinhDang > PHIEN_BAN_DINH_DANG || thongTin.phienBanDuLieu > phienBanDuLieuApp) {
    throw new LoiSaoLuu(ELOI_SAO_LUU.MOI_HON);
  }
  const coMatKhau = file.maHoa !== null && file.maHoa !== undefined;
  if (coMatKhau ? typeof file.duLieu !== 'string' : !laObject(file.duLieu)) {
    throw new LoiSaoLuu(ELOI_SAO_LUU.KHONG_HOP_LE);
  }

  return { thongTin: thongTin as unknown as IThongTinSaoLuu, coMatKhau, file: file as never };
};

/** Kiểm tra cấu trúc nội dung (dữ liệu: bảng => mảng object; cài đặt: object) */
const kiemTraNoiDung = (noiDung: unknown): INoiDungSaoLuu => {
  if (
    !laObject(noiDung) ||
    !laObject(noiDung.duLieu) ||
    !laObject(noiDung.caiDat) ||
    !Object.values(noiDung.duLieu).every(
      (dsDong) => Array.isArray(dsDong) && dsDong.every(laObject)
    )
  ) {
    throw new LoiSaoLuu(ELOI_SAO_LUU.KHONG_HOP_LE);
  }
  return noiDung as unknown as INoiDungSaoLuu;
};

/** Lấy nội dung (giải mã nếu có mật khẩu). Thiếu mật khẩu => CAN_MAT_KHAU, sai => SAI_MAT_KHAU */
export const giaiMaFileSaoLuu = async (
  { file, coMatKhau }: IFileSaoLuuDaDoc,
  matKhau?: string | null
): Promise<INoiDungSaoLuu> => {
  if (!coMatKhau) return kiemTraNoiDung(file.duLieu);
  if (!matKhau) throw new LoiSaoLuu(ELOI_SAO_LUU.CAN_MAT_KHAU);

  const maHoa = file.maHoa!;
  let banRo: Uint8Array;
  try {
    const khoa = await taoKhoa(matKhau, base64SangBytes(maHoa.salt), maHoa);
    banRo = gcm(khoa, base64SangBytes(maHoa.nonce), aadCua(file.thongTin)).decrypt(
      base64SangBytes(file.duLieu as string)
    );
  } catch {
    // GCM xác thực thất bại: sai mật khẩu (hoặc file bị sửa)
    throw new LoiSaoLuu(ELOI_SAO_LUU.SAI_MAT_KHAU);
  }
  try {
    return kiemTraNoiDung(JSON.parse(bytesToUtf8(banRo)));
  } catch (error) {
    if (error instanceof LoiSaoLuu) throw error;
    throw new LoiSaoLuu(ELOI_SAO_LUU.KHONG_HOP_LE);
  }
};

/** Tên file gợi ý: LuongKet_2026-12-10.luongket */
export const tenFileSaoLuu = (ngay: moment.Moment = moment()) =>
  `LuongKet_${ngay.format('YYYY-MM-DD')}.${DUOI_FILE_SAO_LUU}`;

/**
 * Trạng thái nhắc sao lưu: chưa có dữ liệu => không nhắc; đã có mà chưa từng sao lưu hoặc quá 30
 * ngày => canNhac. soNgay = số ngày từ lần sao lưu gần nhất (chưa từng => null)
 */
export const trangThaiSaoLuu = (
  lanGanNhat: string | null | undefined,
  coDuLieu: boolean,
  homNay: moment.Moment = moment()
) => {
  const soNgay = lanGanNhat
    ? homNay.clone().startOf('day').diff(moment(lanGanNhat).startOf('day'), 'days')
    : null;
  return { soNgay, canNhac: coDuLieu && (soNgay === null || soNgay > SO_NGAY_NHAC_SAO_LUU) };
};

/** "Hôm nay", "Hôm qua", "12 ngày trước", "Chưa sao lưu" */
export const moTaLanSaoLuu = (soNgay: number | null) =>
  soNgay === null
    ? 'Chưa sao lưu'
    : soNgay <= 0
    ? 'Hôm nay'
    : soNgay === 1
    ? 'Hôm qua'
    : `${soNgay} ngày trước`;
