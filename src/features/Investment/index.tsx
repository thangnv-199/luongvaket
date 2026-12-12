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
import useDanhMuc from './hooks/useDanhMuc';
import useDanhMucHienThi from './hooks/useDanhMucHienThi';
import { ELOAI_TAI_SAN } from './services';

/**
 * @screen
 * @description Tab Đầu tư: chỉ hiện danh mục người dùng chọn + danh mục đang có giao dịch
 * (useDanhMucHienThi); chưa có danh mục nào => màn chọn nhanh (CategoryChooser). Nút ở góc trên mở
 * danh sách bật/tắt danh mục. Mỗi danh mục 1 thẻ (PortfolioCard), không có thẻ tổng. Chỉ lấy giá
 * cho danh mục đang hiện. Thêm danh mục: thêm cấu hình vào CAU_HINH_DAU_TU + 1 dòng useDanhMuc ở đây
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Investment() {
  const theme = useAppTheme();
  const { thuTu, dsHien, soGiaoDich, daTai, batTat, doiViTri } = useDanhMucHienThi();
  const [moQuanLy, setMoQuanLy] = useState(false);
  // Kéo xuống làm mới giá mọi danh mục. Danh mục đang ẩn: lamMoi không gọi nguồn giá
  const { lamMoi: lamMoiVang } = useDanhMuc(
    ELOAI_TAI_SAN.VANG,
    dsHien.includes(ELOAI_TAI_SAN.VANG)
  );
  const { lamMoi: lamMoiBac } = useDanhMuc(ELOAI_TAI_SAN.BAC, dsHien.includes(ELOAI_TAI_SAN.BAC));
  const { lamMoi: lamMoiTienSo } = useDanhMuc(
    ELOAI_TAI_SAN.TIEN_SO,
    dsHien.includes(ELOAI_TAI_SAN.TIEN_SO)
  );
  const lamMoi = useCallback(
    () => Promise.all([lamMoiVang(), lamMoiBac(), lamMoiTienSo()]),
    [lamMoiVang, lamMoiBac, lamMoiTienSo]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoi);
  const dsChuaHien = thuTu.filter((loai) => !dsHien.includes(loai));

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
            <CategoryChooser dsLoai={thuTu} onChon={(loai) => batTat(loai, true)} />
          ) : (
            <VStack space="md">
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
        thuTu={thuTu}
        dsHien={dsHien}
        soGiaoDich={soGiaoDich}
        batTat={batTat}
        doiViTri={doiViTri}
      />
    </SafeAreaViewCustom>
  );
}
