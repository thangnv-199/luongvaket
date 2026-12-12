import { useState } from 'react';
import { ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Ionicon } from 'src/components/Icons';
import { Heading } from 'src/components/ui/heading';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import ToggleSalaryButton from 'src/features/Work/components/ToggleSalaryButton';
import CategoryChooser from './components/CategoryChooser';
import ManageCategorySheet from './components/ManageCategorySheet';
import PortfolioCard from './components/PortfolioCard';
import useDanhMucHienThi from './hooks/useDanhMucHienThi';

/**
 * @screen
 * @description Tab Đầu tư: chỉ hiện danh mục người dùng chọn + danh mục đang có giao dịch
 * (useDanhMucHienThi); chưa có danh mục nào => màn chọn nhanh (CategoryChooser). Nút ở góc trên mở
 * danh sách bật/tắt danh mục. Mỗi danh mục 1 thẻ (PortfolioCard: tổng vốn + số lần tích luỹ), không
 * có thẻ tổng. Màn chỉ đọc SQLite, không gọi nguồn giá (giá lấy ở màn danh mục). Thêm danh mục: thêm
 * cấu hình vào CAU_HINH_DAU_TU
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function Investment() {
  const theme = useAppTheme();
  const { thuTu, dsHien, soGiaoDich, daTai, batTat, doiViTri } = useDanhMucHienThi();
  const [moQuanLy, setMoQuanLy] = useState(false);
  const dsChuaHien = thuTu.filter((loai) => !dsHien.includes(loai));

  return (
    <SafeAreaViewCustom>
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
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
