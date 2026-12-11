import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Ionicon } from 'src/components/Icons';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';
import useRefreshControl from 'src/hooks/useRefreshControl';
import CategoryChooser from './components/CategoryChooser';
import ManageCategorySheet from './components/ManageCategorySheet';
import PortfolioCard from './components/PortfolioCard';
import PortfolioSummary from './components/PortfolioSummary';
import useDanhMuc from './hooks/useDanhMuc';
import useDanhMucHienThi from './hooks/useDanhMucHienThi';
import {
  DS_LOAI_DAU_TU,
  ELOAI_TAI_SAN,
  EMA_THE_GIOI,
  ETIEN_TE,
  useGetGiaMoiNhat,
} from './services';
import { gopTongDanhMuc, quyDoiTongDanhMuc } from './utils/common';

/**
 * @screen
 * @description Tab Đầu tư: chỉ hiện danh mục người dùng chọn + danh mục đang có giao dịch
 * (useDanhMucHienThi); chưa có danh mục nào => màn chọn nhanh (CategoryChooser). Nút ở góc trên mở
 * danh sách bật/tắt danh mục. Thẻ tổng tài sản (quy về đồng: tiền số USDT nhân tỷ giá USDT/VND,
 * chưa có thì tỷ giá USD Vietcombank) khi có từ 2 danh mục có giao dịch. Chỉ lấy giá cho danh mục
 * đang hiện. Thêm danh mục: thêm cấu hình vào CAU_HINH_DAU_TU + 1 dòng useDanhMuc ở đây
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Investment() {
  const theme = useAppTheme();
  const { dsHien, dsCoGiaoDich, soGiaoDich, daTai, batTat } = useDanhMucHienThi();
  const [moQuanLy, setMoQuanLy] = useState(false);
  const vang = useDanhMuc(ELOAI_TAI_SAN.VANG, dsHien.includes(ELOAI_TAI_SAN.VANG));
  const bac = useDanhMuc(ELOAI_TAI_SAN.BAC, dsHien.includes(ELOAI_TAI_SAN.BAC));
  const tienSo = useDanhMuc(ELOAI_TAI_SAN.TIEN_SO, dsHien.includes(ELOAI_TAI_SAN.TIEN_SO));
  const { data: dsTyGia } = useGetGiaMoiNhat({ params: ELOAI_TAI_SAN.THE_GIOI });
  const { lamMoi: lamMoiVang } = vang;
  const { lamMoi: lamMoiBac } = bac;
  const { lamMoi: lamMoiTienSo } = tienSo;
  // Danh mục đang ẩn: lamMoi không gọi nguồn giá
  const lamMoi = useCallback(
    () => Promise.all([lamMoiVang(), lamMoiBac(), lamMoiTienSo()]),
    [lamMoiVang, lamMoiBac, lamMoiTienSo]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoi);
  const dsDanhMuc = [vang, bac, tienSo].filter((item) =>
    dsCoGiaoDich.includes(item.cauHinh.loaiTaiSan)
  );
  const dsChuaHien = DS_LOAI_DAU_TU.filter((loai) => !dsHien.includes(loai));

  // Tỷ giá quy USDT ra đồng
  const usdt = dsTyGia?.find((item) => item.maSanPham === EMA_THE_GIOI.USDT_VND);
  const usd = dsTyGia?.find((item) => item.maSanPham === EMA_THE_GIOI.USD_VND);
  const tyGiaUsdt = usdt?.giaMuaVao ?? usd?.giaBanRa ?? usd?.giaMuaVao ?? null;
  const dsTongVnd = dsDanhMuc.flatMap((item) =>
    item.cauHinh.tienTe === ETIEN_TE.VND
      ? [item.tong]
      : tyGiaUsdt
      ? [quyDoiTongDanhMuc(item.tong, tyGiaUsdt)]
      : []
  );
  const thieuTyGia = !tyGiaUsdt && !!tienSo.dsGiaoDich.length;

  return (
    <SafeAreaViewCustom>
      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          dsHien.length ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[theme.PRIMARY]}
              tintColor={theme.PRIMARY}
            />
          ) : undefined
        }
      >
        <HStack className="mb-6 items-center justify-between">
          <Heading size="2xl">Đầu tư</Heading>
          <HStack className="items-center gap-1">
            <ToggleSalaryButton />
            {daTai && !!dsHien.length && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chọn danh mục đầu tư"
                hitSlop={8}
                onPress={() => setMoQuanLy(true)}
                className="px-2 active:opacity-60"
              >
                <Ionicon name="options-outline" size={22} color={theme.PRIMARY} />
              </Pressable>
            )}
          </HStack>
        </HStack>

        {/* Chưa đọc xong lựa chọn/giao dịch: để trống, tránh nháy màn chọn danh mục */}
        {daTai &&
          (!dsHien.length ? (
            <CategoryChooser dsLoai={DS_LOAI_DAU_TU} onChon={(loai) => batTat(loai, true)} />
          ) : (
            <VStack space="md">
              {dsDanhMuc.length >= 2 && (
                <PortfolioSummary
                  tieuDe="Tổng tài sản đầu tư"
                  tong={gopTongDanhMuc(dsTongVnd)}
                  canhBaoRieng={
                    thieuTyGia
                      ? 'Chưa có tỷ giá USDT nên chưa cộng tiền số. Kéo xuống để lấy giá.'
                      : undefined
                  }
                />
              )}
              {dsHien.map((loai) => (
                <PortfolioCard key={loai} loaiTaiSan={loai} />
              ))}
              {!!dsChuaHien.length && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setMoQuanLy(true)}
                  className="flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-4 active:opacity-70"
                >
                  <Ionicon name="add" size={20} color={theme.PRIMARY} />
                  <Text className="font-medium text-primary">Thêm danh mục</Text>
                </Pressable>
              )}
            </VStack>
          ))}
      </ScrollView>

      <ManageCategorySheet
        isOpen={moQuanLy}
        onClose={() => setMoQuanLy(false)}
        dsHien={dsHien}
        soGiaoDich={soGiaoDich}
        batTat={batTat}
      />
    </SafeAreaViewCustom>
  );
}
