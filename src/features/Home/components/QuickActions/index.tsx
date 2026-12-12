import { useState } from 'react';
import { Ionicon, IoniconProps, MaterialCommunityIcon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { CAU_HINH_DAU_TU, TLoaiDauTu } from 'src/features/Investment/services';
import type { INoiLamViec } from 'src/features/Work/services/Work.type';

interface IQuickActionsProps {
  /** Danh mục đầu tư đang hiện (thêm giao dịch chọn trong số này) */
  dsDanhMuc: TLoaiDauTu[];
  dsNoiLamViec: INoiLamViec[];
}

/**
 * @component
 * @description Lưới thao tác nhanh ở Trang chủ:
 * - Thêm giao dịch: 1 danh mục => mở form luôn, nhiều => hiện hàng chọn danh mục ngay dưới lưới
 *   (bấm lại để đóng), chưa có => tab Đầu tư. Không dùng BottomSheet/Modal: Modal mở từ đây có lúc
 *   không vẽ ra nhưng lớp nền vẫn chặn chạm => app như bị treo
 * - Nhập lương: đúng 1 nơi đang làm => form mức lương, chưa có nơi làm việc => thêm nơi làm việc,
 *   còn lại => danh sách nơi làm việc
 * - Tính lương Gross ⇄ Net, Ước tính lương hưu
 */
export default function QuickActions({ dsDanhMuc, dsNoiLamViec }: IQuickActionsProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const [chonDanhMuc, setChonDanhMuc] = useState(false);

  const themGiaoDich = (loaiTaiSan: TLoaiDauTu) => {
    setChonDanhMuc(false);
    navigation.navigate(SCREENS_NAME.ASSET_TRANSACTION_FORM, { loaiTaiSan });
  };

  const dsDangLam = dsNoiLamViec.filter((item) => !item.ketThuc);

  const dsNut: { key: string; icon: IoniconProps['name']; nhan: string; onPress: () => void }[] = [
    {
      key: 'giaoDich',
      icon: 'add-circle-outline',
      nhan: 'Thêm giao dịch',
      onPress: () => {
        if (dsDanhMuc.length === 1) themGiaoDich(dsDanhMuc[0]);
        else if (dsDanhMuc.length > 1) setChonDanhMuc((mo) => !mo);
        else navigation.navigate(SCREENS_NAME.INVESTMENT);
      },
    },
    {
      key: 'luong',
      icon: 'cash-outline',
      nhan: 'Nhập lương',
      onPress: () => {
        if (dsDangLam.length === 1) {
          navigation.navigate(SCREENS_NAME.SALARY_FORM, { noiLamViecId: dsDangLam[0].id });
        } else if (!dsNoiLamViec.length) navigation.navigate(SCREENS_NAME.WORKPLACE_FORM);
        else navigation.navigate(SCREENS_NAME.WORKPLACE_LIST);
      },
    },
    {
      key: 'tinhLuong',
      icon: 'calculator-outline',
      nhan: 'Gross ⇄ Net',
      onPress: () => navigation.navigate(SCREENS_NAME.SALARY_CALCULATOR),
    },
    {
      key: 'huu',
      icon: 'umbrella-outline',
      nhan: 'Lương hưu',
      onPress: () => navigation.navigate(SCREENS_NAME.PENSION_ESTIMATE),
    },
  ];

  const moChon = chonDanhMuc && dsDanhMuc.length > 1;

  return (
    <VStack className="gap-2">
      <HStack className="gap-2">
        {dsNut.map((nut) => {
          const dangMo = nut.key === 'giaoDich' && moChon;
          return (
            <Pressable
              key={nut.key}
              accessibilityRole="button"
              accessibilityLabel={nut.nhan}
              accessibilityState={nut.key === 'giaoDich' ? { expanded: moChon } : undefined}
              onPress={nut.onPress}
              className={`flex-1 items-center gap-1.5 rounded-2xl px-1 py-3 active:opacity-70 ${
                dangMo ? 'bg-primary/15' : 'bg-secondary'
              }`}
            >
              <Box className="h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Ionicon name={nut.icon} size={22} color={theme.PRIMARY} />
              </Box>
              <Text size="xs" className="text-center font-medium" numberOfLines={2}>
                {nut.nhan}
              </Text>
            </Pressable>
          );
        })}
      </HStack>

      {moChon && (
        <VStack className="gap-2 rounded-2xl bg-secondary p-3">
          <Text size="sm" className="text-muted-foreground">
            Thêm giao dịch vào danh mục
          </Text>
          <HStack className="flex-wrap gap-2">
            {dsDanhMuc.map((loai) => (
              <Pressable
                key={loai}
                accessibilityRole="button"
                accessibilityLabel={`Thêm giao dịch ${CAU_HINH_DAU_TU[loai].tenThuong}`}
                onPress={() => themGiaoDich(loai)}
                className="flex-row items-center gap-2 rounded-full border border-border bg-background px-3 py-2 active:opacity-60"
              >
                <MaterialCommunityIcon
                  name={CAU_HINH_DAU_TU[loai].icon}
                  size={18}
                  color={theme.PRIMARY}
                />
                <Text size="sm" className="font-medium">
                  {CAU_HINH_DAU_TU[loai].ten}
                </Text>
              </Pressable>
            ))}
          </HStack>
        </VStack>
      )}
    </VStack>
  );
}
