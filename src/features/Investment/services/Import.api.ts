import { db, queryRows } from 'src/configs/database';
import { chonVaDocFile } from 'src/utils/saveFile';
import { chonCoinKhop, docFileSan } from '../utils/importSan';
import { timCoin } from './Crypto.api';
import { ENGUON_NHAP } from './Import.enum';
import type { IKetQuaDocFileSan, ILanNhap, INhapGiaoDichPayload } from './Import.type';
import { giaTriGiaoDich, SQL_THEM_GIAO_DICH } from './Investment.api';
import type { IKetQuaTimCoin } from './Investment.type';

/** Chọn file CSV của 1 sàn rồi đọc. Huỷ => null; file sai => LoiNhapFile */
export const chonFileSan = async (
  nguon: ENGUON_NHAP
): Promise<(IKetQuaDocFileSan & { tenFile: string }) | null> => {
  const file = await chonVaDocFile();
  return file ? { ...docFileSan(file.noiDung, file.tenFile, nguon), tenFile: file.tenFile } : null;
};

//Lệnh của 1 sàn đã nhập (maNgoai => giao dịch)
export const getLenhDaNhapKey = 'getLenhDaNhap';
export const getLenhDaNhap = (nguon: ENGUON_NHAP) =>
  queryRows<{ maNgoai: string; giaoDichId: number }>(
    'SELECT maNgoai, giaoDichId FROM lenh_da_nhap WHERE maNgoai LIKE ?',
    [`${nguon}:%`]
  );

/**
 * Ghi 1 lần nhập trong 1 transaction: lần nhập, coin mới (đã có thì giữ), giao dịch theo thứ tự
 * truyền vào (cũ trước => id tăng dần đúng thứ tự trong ngày), liên kết lệnh sàn => giao dịch
 * (maNgoai trùng => lỗi, không ghi gì). Trả số giao dịch đã thêm
 */
export const nhapGiaoDich = async ({
  nguon,
  tenFile,
  dsGiaoDich,
  dsCoinMoi,
}: INhapGiaoDichPayload): Promise<number> => {
  await db.transaction(async (tx) => {
    const { insertId: lanNhapId } = await tx.execute(
      'INSERT INTO lan_nhap_giao_dich (nguon, tenFile, soGiaoDich) VALUES (?, ?, ?)',
      [nguon, tenFile, dsGiaoDich.length]
    );
    for (const coin of dsCoinMoi) {
      await tx.execute(
        `INSERT INTO san_pham_dau_tu (loaiTaiSan, ma, ten, tenNgan, maNguon) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT (loaiTaiSan, ma) DO NOTHING`,
        [coin.loaiTaiSan, coin.ma, coin.ten, coin.tenNgan, coin.maNguon]
      );
    }
    for (const { dsMaNgoai, ...giaoDich } of dsGiaoDich) {
      const { insertId } = await tx.execute(SQL_THEM_GIAO_DICH, giaTriGiaoDich(giaoDich));
      for (const maNgoai of dsMaNgoai) {
        await tx.execute(
          'INSERT INTO lenh_da_nhap (maNgoai, giaoDichId, lanNhapId) VALUES (?, ?, ?)',
          [maNgoai, insertId!, lanNhapId!]
        );
      }
    }
  });
  return dsGiaoDich.length;
};

//Lần nhập gần nhất còn giao dịch (để hoàn tác). Không có => null
export const getLanNhapGanNhatKey = 'getLanNhapGanNhat';
export const getLanNhapGanNhat = async (): Promise<ILanNhap | null> => {
  const [lanNhap] = await queryRows<ILanNhap>(
    `SELECT l.id, l.nguon, l.tenFile, l.soGiaoDich, l.taoLuc,
       (SELECT COUNT(DISTINCT d.giaoDichId) FROM lenh_da_nhap d WHERE d.lanNhapId = l.id) AS conLai
     FROM lan_nhap_giao_dich l ORDER BY l.id DESC LIMIT 1`
  );
  return lanNhap?.conLai ? lanNhap : null;
};

//Hoàn tác 1 lần nhập: xoá các giao dịch còn lại của lần đó (coin đã thêm vẫn giữ)
export const hoanTacLanNhap = async (id: number): Promise<void> => {
  await db.transaction(async (tx) => {
    await tx.execute(
      'DELETE FROM giao_dich_dau_tu WHERE id IN (SELECT giaoDichId FROM lenh_da_nhap WHERE lanNhapId = ?)',
      [id]
    );
    await tx.execute('DELETE FROM lenh_da_nhap WHERE lanNhapId = ?', [id]);
    await tx.execute('DELETE FROM lan_nhap_giao_dich WHERE id = ?', [id]);
  });
};

/** Chờ (ms) */
const cho = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Tìm coin CoinGecko cho từng ký hiệu (lần lượt, cách nhau 1 giây, bị giới hạn lượt gọi thì chờ rồi
 * thử lại tối đa 2 lần) => ký hiệu: coin trùng ký hiệu vốn hoá lớn nhất, không thấy / lỗi => null
 */
export const timCoinTheoKyHieuKey = 'timCoinTheoKyHieu';
export const timCoinTheoKyHieu = async (
  dsKyHieu: string[]
): Promise<Record<string, IKetQuaTimCoin | null>> => {
  const ketQua: Record<string, IKetQuaTimCoin | null> = {};
  for (const [index, kyHieu] of dsKyHieu.entries()) {
    if (index) await cho(1000);
    ketQua[kyHieu] = null;
    for (let lan = 0; lan < 3; lan += 1) {
      try {
        ketQua[kyHieu] = chonCoinKhop(kyHieu, await timCoin(kyHieu));
        break;
      } catch (error: any) {
        if (error?.response?.status !== 429 || lan === 2) break;
        await cho(15000);
      }
    }
  }
  return ketQua;
};
