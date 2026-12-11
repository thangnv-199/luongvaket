import moment from 'moment';
// Chỉ import type/hằng số (không kéo theo SQLite) để test được thuần JS
import type { IGiaMoi } from '../services/Investment.type';
import { CAU_HINH_BAC, EMA_PHU_QUY, LUONG_MOI_KG } from '../services/Silver.enum';

/** Giải mã ký tự HTML: "B&#x1EA0;C" => "BẠC", &amp; &nbsp;... */
export const giaiMaHtml = (chuoi: string) =>
  chuoi
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, so) => String.fromCodePoint(Number(so)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

/** Nội dung chữ của 1 đoạn HTML: bỏ thẻ, giải mã, gộp khoảng trắng, viết hoa */
const chuHoa = (html: string) =>
  giaiMaHtml(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

/** "1,526,000" => 1526000. "_" / rỗng => null */
const docGia = (chuoi: string) => {
  const so = Number(chuoi.replace(/[^\d]/g, ''));
  return so > 0 ? so : null;
};

/** Dòng bảng giá => mã EMA_PHU_QUY (theo nhóm + tên sản phẩm). Không dùng => null */
const maDong = (nhom: string, ten: string): EMA_PHU_QUY | null => {
  if (nhom.includes('KHÁC')) return ten.includes('999') ? EMA_PHU_QUY.KHAC_999 : null;
  if (ten.includes('MỸ NGHỆ')) return EMA_PHU_QUY.MY_NGHE;
  if (ten.includes('999') && (ten.includes('MIẾNG') || ten.includes('THỎI'))) {
    return EMA_PHU_QUY.PHU_QUY_999;
  }
  return null;
};

/**
 * Trang bảng giá bạc Phú Quý (HTML) => giá các loại bạc của app (đồng/lượng). Đọc lần lượt các dòng
 * của bảng `silver-price-table`: dòng nhóm (BẠC THƯƠNG HIỆU PHÚ QUÝ / KHÁC) và dòng sản phẩm (tên,
 * đơn vị, giá mua vào, giá bán ra). Giá theo kg được đổi ra lượng; cùng 1 mã lấy dòng đầu tiên (miếng
 * 1 lượng và thỏi 5-10 lượng cùng giá). Giờ cập nhật "10:56" + "11/12/2026" (giờ Việt Nam)
 */
export const chuyenGiaPhuQuy = (html: string): IGiaMoi[] => {
  const bang = /<table[^>]*silver-price-table[\s\S]*?<\/table>/i.exec(html)?.[0] ?? '';
  const theoMa = new Map<EMA_PHU_QUY, { giaMuaVao: number; giaBanRa: number | null }>();
  let nhom = '';

  for (const [, dong] of bang.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    if (/silver-price-group-row|colspan/i.test(dong) && !/silver-product-name/.test(dong)) {
      nhom = chuHoa(dong);
      continue;
    }
    const o = (lop: string) =>
      new RegExp(`<td[^>]*class="[^"]*${lop}[^"]*"[^>]*>([\\s\\S]*?)<\\/td>`, 'i').exec(dong)?.[1];
    const ten = o('silver-product-name');
    const mua = o('silver-buy-price');
    if (!ten || !mua) continue;

    const ma = maDong(nhom, chuHoa(ten));
    const giaMua = docGia(mua);
    if (!ma || !giaMua || theoMa.has(ma)) continue;

    // Đơn vị: VNĐ/LƯỢNG hoặc VNĐ/KG
    const heSo = chuHoa(o('silver-unit') ?? '').includes('KG') ? 1 / LUONG_MOI_KG : 1;
    const giaBan = docGia(o('silver-sell-price') ?? '');
    theoMa.set(ma, {
      giaMuaVao: Math.round(giaMua * heSo),
      giaBanRa: giaBan ? Math.round(giaBan * heSo) : null,
    });
  }

  const gio = /id="last-update-time[^"]*"[^>]*>\s*([\d:]+)/i.exec(html)?.[1];
  const ngay = /id="last-update-date[^"]*"[^>]*>\s*([\d/]+)/i.exec(html)?.[1];
  const niemYet = gio && ngay ? moment(`${ngay} ${gio}`, 'DD/MM/YYYY HH:mm', true) : null;
  const niemYetLuc = niemYet?.isValid() ? niemYet.toISOString() : null;

  return CAU_HINH_BAC.dsSanPham.flatMap((sanPham) => {
    const gia = sanPham.maNguon ? theoMa.get(sanPham.maNguon as EMA_PHU_QUY) : undefined;
    return gia ? [{ maSanPham: sanPham.ma, ...gia, niemYetLuc }] : [];
  });
};
