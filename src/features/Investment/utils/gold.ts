import moment from 'moment';
// Chỉ import type/hằng số (không kéo theo SQLite) để test được thuần JS
import { CAU_HINH_VANG, HE_SO_GIA_PNJ } from '../services/Gold.enum';
import type { IGiaVangPnjResponse } from '../services/Gold.type';
import type { IGiaMoi } from '../services/Investment.type';

/** Bảng giá PNJ => giá các loại vàng của app (đồng/chỉ). Bỏ dòng không dùng / không có giá mua */
export const chuyenGiaPnj = (body: IGiaVangPnjResponse): IGiaMoi[] => {
  const niemYet = body.updateDate ? moment(body.updateDate, 'DD/MM/YYYY HH:mm:ss', true) : null;
  const niemYetLuc = niemYet?.isValid() ? niemYet.toISOString() : null;
  const theoMaPnj = new Map((body.data ?? []).map((item) => [item.masp, item]));

  return CAU_HINH_VANG.dsSanPham.flatMap((loai) => {
    const dong = loai.maNguon ? theoMaPnj.get(loai.maNguon) : undefined;
    if (!dong || !(dong.giamua > 0)) return [];
    return [
      {
        maSanPham: loai.ma,
        giaMuaVao: Math.round(dong.giamua * HE_SO_GIA_PNJ),
        giaBanRa: Number(dong.giaban) > 0 ? Math.round(Number(dong.giaban) * HE_SO_GIA_PNJ) : null,
        niemYetLuc,
      },
    ];
  });
};
