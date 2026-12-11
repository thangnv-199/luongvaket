import { useCallback } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';
import useRefreshControl from 'src/hooks/useRefreshControl';
import PortfolioCard from './components/PortfolioCard';
import PortfolioSummary from './components/PortfolioSummary';
import useDanhMuc from './hooks/useDanhMuc';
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
 * @description Tab Đầu tư: thẻ tổng tài sản đầu tư (khi đã có giao dịch, quy về đồng: tiền số USDT
 * nhân tỷ giá USDT/VND, chưa có thì tỷ giá USD Vietcombank) + mỗi danh mục (vàng, bạc, tiền số) 1
 * card tóm tắt, bấm vào để xem chi tiết. Kéo xuống để lấy giá mới. Thêm danh mục: thêm cấu hình
 * vào CAU_HINH_DAU_TU + 1 dòng useDanhMuc ở đây
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Investment() {
  const theme = useAppTheme();
  const vang = useDanhMuc(ELOAI_TAI_SAN.VANG);
  const bac = useDanhMuc(ELOAI_TAI_SAN.BAC);
  const tienSo = useDanhMuc(ELOAI_TAI_SAN.TIEN_SO);
  const { data: dsTyGia } = useGetGiaMoiNhat({ params: ELOAI_TAI_SAN.THE_GIOI });
  const { lamMoi: lamMoiVang } = vang;
  const { lamMoi: lamMoiBac } = bac;
  const { lamMoi: lamMoiTienSo } = tienSo;
  const lamMoi = useCallback(
    () => Promise.all([lamMoiVang(), lamMoiBac(), lamMoiTienSo()]),
    [lamMoiVang, lamMoiBac, lamMoiTienSo]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoi);
  const dsDanhMuc = [vang, bac, tienSo];
  const coGiaoDich = dsDanhMuc.some((item) => item.dsGiaoDich.length);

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
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.PRIMARY]}
            tintColor={theme.PRIMARY}
          />
        }
      >
        <HStack className="mb-6 items-center justify-between">
          <Heading size="2xl">Đầu tư</Heading>
          <ToggleSalaryButton />
        </HStack>

        <VStack space="md">
          {coGiaoDich && (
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
          {DS_LOAI_DAU_TU.map((loai) => (
            <PortfolioCard key={loai} loaiTaiSan={loai} />
          ))}
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
