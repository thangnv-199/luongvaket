import { useFocusEffect } from '@react-navigation/native';
import { useAtomValue } from 'jotai';
import { useCallback, useState } from 'react';
import { db } from 'src/configs/database';
// Import thẳng từng file (không qua services/index): Backup.api kéo theo module native đọc/ghi
// file, lỗi native (vd. chưa build lại app) không được làm crash tab Tài khoản
import { lanSaoLuuAtom } from '../services/Backup.atom';
import { BANG_DU_LIEU_CHINH } from '../services/Backup.enum';
import { moTaLanSaoLuu, trangThaiSaoLuu } from '../utils/backup';

/**
 * @hook
 * @description Trạng thái sao lưu: lần gần nhất (mô tả "12 ngày trước"), cần nhắc không (đã có dữ
 * liệu mà chưa sao lưu / quá 30 ngày). Kiểm tra lại có dữ liệu mỗi khi màn hình được focus
 */
/** Đã có dữ liệu do người dùng nhập chưa (để biết có cần nhắc sao lưu) */
const coDuLieuCanSaoLuu = () =>
  BANG_DU_LIEU_CHINH.some(
    (bang) => Number(db.executeSync(`SELECT COUNT(*) AS soDong FROM ${bang}`).rows[0]?.soDong) > 0
  );

const useTrangThaiSaoLuu = () => {
  const lanSaoLuu = useAtomValue(lanSaoLuuAtom);
  const [coDuLieu, setCoDuLieu] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setCoDuLieu(coDuLieuCanSaoLuu());
    }, [])
  );

  const { soNgay, canNhac } = trangThaiSaoLuu(lanSaoLuu, coDuLieu);
  return { lanSaoLuu, moTa: moTaLanSaoLuu(soNgay), canNhac };
};

export default useTrangThaiSaoLuu;
