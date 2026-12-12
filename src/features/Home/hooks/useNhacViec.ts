import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import usePhienBanMoi from 'src/features/Account/hooks/usePhienBanMoi';
import useTrangThaiSaoLuu from 'src/features/Account/hooks/useTrangThaiSaoLuu';
import { laySanPham } from 'src/features/Investment/services';
import useKiemTraBhxh from 'src/features/Work/hooks/useKiemTraBhxh';
import { useGetDanhSachNguoiPhuThuoc, useGetThongTinBhxh } from 'src/features/Work/services';
import { isoSangThangHienThi } from 'src/features/Work/utils';
import type { IDuLieuThuNhap } from 'src/features/Work/services/Income.type';
import type { IoniconProps } from 'src/components/Icons';
import type useTaiSanDauTu from './useTaiSanDauTu';
import { ngayHienThi, nhacNguoiPhuThuoc, nhacTheBhyt } from '../utils/nhacViec';

export interface INhacViec {
  key: string;
  icon: IoniconProps['name'];
  /** Mức độ: loi = đỏ, canhBao = cam, thongTin = màu chủ đạo */
  mucDo: 'loi' | 'canhBao' | 'thongTin';
  tieuDe: string;
  moTa?: string;
  onPress: () => void;
}

/**
 * @hook
 * @description Việc cần chú ý ở Trang chủ (chỉ những việc đang có): vấn đề quyền lợi BHXH, tháng đã
 * làm chưa có mức lương, giá tài sản không lấy được / sản phẩm chưa có giá (đang tạm tính bằng giá
 * vốn), thẻ BHYT sắp / đã hết hạn, người phụ thuộc sắp hết giảm trừ / con sắp đủ 18 tuổi, chưa sao
 * lưu, có bản mới chưa xem. Xếp đỏ trước, cam, rồi thông tin
 */
export default function useNhacViec(
  duLieuThuNhap: IDuLieuThuNhap,
  taiSan: ReturnType<typeof useTaiSanDauTu>
): INhacViec[] {
  const navigation = useAppNavigation();
  const { soCanXuLy, soNenKiemTra } = useKiemTraBhxh();
  const saoLuu = useTrangThaiSaoLuu();
  const { coMoi } = usePhienBanMoi();
  const { data: thongTinBhxh } = useGetThongTinBhxh();
  const { data: dsNguoiPhuThuoc } = useGetDanhSachNguoiPhuThuoc();
  const ds: INhacViec[] = [];

  if (soCanXuLy + soNenKiemTra > 0) {
    ds.push({
      key: 'bhxh',
      icon: 'shield-checkmark-outline',
      mucDo: soCanXuLy ? 'loi' : 'canhBao',
      tieuDe: [
        soCanXuLy ? `${soCanXuLy} vấn đề BHXH cần xử lý` : '',
        soNenKiemTra ? `${soNenKiemTra} điểm BHXH nên kiểm tra` : '',
      ]
        .filter(Boolean)
        .join(' · '),
      moTa: 'Kiểm tra quyền lợi bảo hiểm xã hội',
      onPress: () => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE, { tab: 'kiemTra' }),
    });
  }

  const theBhyt = nhacTheBhyt(thongTinBhxh?.hanTheBhyt);
  if (theBhyt && thongTinBhxh?.hanTheBhyt) {
    ds.push({
      key: 'theBhyt',
      icon: 'medkit-outline',
      mucDo: theBhyt.daHetHan ? 'loi' : 'canhBao',
      tieuDe: theBhyt.daHetHan
        ? 'Thẻ BHYT đã hết hạn'
        : theBhyt.conNgay
        ? `Thẻ BHYT còn ${theBhyt.conNgay} ngày hết hạn`
        : 'Thẻ BHYT hết hạn hôm nay',
      moTa: `Hạn thẻ ${ngayHienThi(thongTinBhxh.hanTheBhyt)}. Gia hạn xong thì cập nhật hạn mới`,
      onPress: () => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_INFO_FORM),
    });
  }

  nhacNguoiPhuThuoc(dsNguoiPhuThuoc ?? []).forEach(({ nguoi, loai, thang }) => {
    ds.push({
      key: `phuThuoc_${loai}_${nguoi.id}`,
      icon: 'people-outline',
      mucDo: loai === 'du_18' ? 'canhBao' : 'thongTin',
      tieuDe:
        loai === 'du_18'
          ? `${nguoi.hoTen} đủ 18 tuổi tháng ${isoSangThangHienThi(thang)}`
          : `Giảm trừ cho ${nguoi.hoTen} kết thúc tháng ${isoSangThangHienThi(thang)}`,
      moTa:
        loai === 'du_18'
          ? 'Chỉ còn giảm trừ nếu đang đi học hoặc khuyết tật, nếu không thì nhập tháng kết thúc'
          : 'Kiểm tra lại nếu người này vẫn còn được giảm trừ',
      onPress: () =>
        navigation.navigate(SCREENS_NAME.DEPENDENT_FORM, { nguoiPhuThuocId: nguoi.id }),
    });
  });

  const soThangThieuLuong = duLieuThuNhap.thangThieuLuong.length;
  if (soThangThieuLuong) {
    ds.push({
      key: 'thieuLuong',
      icon: 'cash-outline',
      mucDo: 'canhBao',
      tieuDe: `${soThangThieuLuong} tháng đã làm chưa có mức lương`,
      moTa: 'Thống kê thu nhập đang thiếu các tháng này',
      onPress: () => navigation.navigate(SCREENS_NAME.WORKPLACE_LIST),
    });
  }

  taiSan.dsCoGiaoDich.forEach((loai) => {
    const { cauHinh, dsDangGiu, loiCapNhat } = taiSan.theoLoai[loai];
    const moDanhMuc = () => navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, { loaiTaiSan: loai });
    // Sản phẩm có nguồn giá tự động mà lỗi => báo lỗi lấy giá, không có nguồn => cần nhập tay
    const dsChuaCoGia = dsDangGiu.filter((item) => !item.gia);
    if (dsChuaCoGia.length) {
      ds.push({
        key: `chuaCoGia_${loai}`,
        icon: 'pricetag-outline',
        mucDo: 'canhBao',
        tieuDe: `${dsChuaCoGia.length} loại ${cauHinh.tenThuong} chưa có giá`,
        moTa: dsChuaCoGia.some((item) => !laySanPham(cauHinh, item.maSanPham)?.maNguon)
          ? 'Nhập giá tay, đang tạm tính bằng giá vốn'
          : 'Đang tạm tính bằng giá vốn',
        onPress: moDanhMuc,
      });
    } else if (loiCapNhat && dsDangGiu.length) {
      ds.push({
        key: `loiGia_${loai}`,
        icon: 'cloud-offline-outline',
        mucDo: 'thongTin',
        tieuDe: `Chưa lấy được giá ${cauHinh.tenThuong} mới`,
        moTa: 'Đang dùng giá lần trước, kéo xuống để thử lại',
        onPress: moDanhMuc,
      });
    }
  });

  if (saoLuu.canNhac) {
    ds.push({
      key: 'saoLuu',
      icon: 'cloud-upload-outline',
      mucDo: 'canhBao',
      tieuDe: saoLuu.lanSaoLuu ? 'Đã lâu chưa sao lưu dữ liệu' : 'Chưa sao lưu dữ liệu',
      moTa: saoLuu.lanSaoLuu
        ? `Sao lưu gần nhất: ${saoLuu.moTa.toLowerCase()}. Gỡ app là mất dữ liệu`
        : 'Dữ liệu chỉ lưu trên máy, gỡ app là mất',
      onPress: () => navigation.navigate(SCREENS_NAME.BACKUP_RESTORE),
    });
  }

  if (coMoi) {
    ds.push({
      key: 'phienBanMoi',
      icon: 'sparkles-outline',
      mucDo: 'thongTin',
      tieuDe: 'Có gì mới trong bản này',
      onPress: () => navigation.navigate(SCREENS_NAME.CHANGELOG),
    });
  }

  const thuTu = { loi: 0, canhBao: 1, thongTin: 2 };
  return ds.sort((a, b) => thuTu[a.mucDo] - thuTu[b.mucDo]);
}
