import { useAtomValue } from 'jotai';
import { ReactNode, useMemo } from 'react';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { iconMocSuNghiep } from 'src/features/Work/components/CareerMilestoneItem';
import useTimelineSuNghiep from 'src/features/Work/hooks/useTimelineSuNghiep';
import { hienLuongAtom, useGetDanhSachNoiLamViec } from 'src/features/Work/services';
import {
  formatSoTien,
  formatPhanTram,
  formatSoThang,
  isoSangThangHienThi,
} from 'src/features/Work/utils';
import { formatConThang, mocGanDay, phanTichSuNghiep } from '../../utils/suNghiep';

interface IDongSuNghiep {
  key: string;
  icon: IoniconProps['name'];
  tieuDe: string;
  moTa: string;
  benPhai?: ReactNode;
  /** Thanh tiến độ 0..1 dưới mô tả */
  tienDo?: number;
  tab: 'congTy' | 'cotMoc';
}

/**
 * @component
 * @description Thẻ "Sự nghiệp" ở Trang chủ, cùng khung với thẻ Đầu tư / Thu nhập: vị trí đang làm +
 * thời gian ở công ty, tổng thời gian đi làm › mốc sắp tới (tròn N năm đi làm / ở công ty, thanh
 * tiến độ) › tối đa 2 mốc gần nhất của Timeline sự nghiệp. Chạm dòng => Nơi làm việc (tab Công ty /
 * Cột mốc). Chưa có nơi làm việc => không hiện
 */
export default function CareerCard() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const { data: dsNoiLamViec } = useGetDanhSachNoiLamViec();
  const { dsMoc } = useTimelineSuNghiep();

  const suNghiep = useMemo(() => phanTichSuNghiep(dsNoiLamViec ?? []), [dsNoiLamViec]);
  const dsGanDay = useMemo(() => mocGanDay(dsMoc), [dsMoc]);

  const { viTri, congTy } = suNghiep;
  if (!viTri || !congTy) return null;

  const dsDong: IDongSuNghiep[] = [
    {
      key: 'hien_tai',
      icon: 'briefcase-outline',
      tieuDe: suNghiep.dangLam ? viTri.chucDanh : 'Đang nghỉ việc',
      moTa: suNghiep.dangLam
        ? `${congTy.tenCongTy} · ${congTy.soThang ? formatSoThang(congTy.soThang) : 'mới vào'}`
        : `Gần nhất: ${viTri.chucDanh} · ${congTy.tenCongTy}`,
      // benPhai: suNghiep.tongSoThang > 0 && (
      //   <VStack className="items-end">
      //     <Text className="font-semibold">{formatSoThang(suNghiep.tongSoThang)}</Text>
      //     <Text size="xs" className="text-muted-foreground">
      //       đi làm
      //     </Text>
      //   </VStack>
      // ),
      tab: 'congTy',
    },
  ];

  const sapToi = suNghiep.dsMocSapToi[0];
  if (sapToi) {
    dsDong.push({
      key: 'sap_toi',
      icon: sapToi.loai === 'tham_nien' ? 'trophy-outline' : 'business-outline',
      tieuDe: sapToi.tieuDe,
      moTa: `${formatConThang(sapToi.conThang)} · tháng ${isoSangThangHienThi(sapToi.thang)}`,
      tienDo: sapToi.tienDo,
      tab: 'cotMoc',
    });
  }

  dsGanDay.forEach((moc) => {
    dsDong.push({
      key: moc.key,
      icon: iconMocSuNghiep(moc),
      tieuDe: moc.tieuDe,
      moTa: [isoSangThangHienThi(moc.thang), moc.moTa].filter(Boolean).join(' · '),
      benPhai:
        moc.phanTram !== null ? (
          <Text
            size="sm"
            className={`font-semibold ${
              moc.phanTram > 0 ? 'text-success-green' : 'text-destructive'
            }`}
          >
            {formatPhanTram(moc.phanTram)}
          </Text>
        ) : moc.soTien !== null ? (
          <Text size="sm" className="font-semibold">
            {formatSoTien(moc.soTien, hien)}
          </Text>
        ) : null,
      tab: 'cotMoc',
    });
  });

  return (
    <VStack className="gap-2">
      <Text className="font-semibold">Sự nghiệp</Text>
      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {dsDong.map((dong, index) => (
          <Pressable
            key={dong.key}
            accessibilityRole="button"
            accessibilityLabel={`${dong.tieuDe}, ${dong.moTa}`}
            onPress={() => navigation.navigate(SCREENS_NAME.WORKPLACE_LIST, { tab: dong.tab })}
            className={`flex-row items-center gap-3 py-3 active:opacity-60 ${
              index ? 'border-t border-border' : ''
            }`}
          >
            <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Ionicon name={dong.icon} size={22} color={theme.PRIMARY} />
            </Box>

            <VStack className="flex-1">
              <Text className="font-semibold" numberOfLines={2}>
                {dong.tieuDe}
              </Text>
              <Text size="xs" className="text-muted-foreground" numberOfLines={1}>
                {dong.moTa}
              </Text>
              {dong.tienDo !== undefined && (
                <Box className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-primary/15">
                  <Box
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round(Math.min(1, dong.tienDo) * 100)}%` }}
                  />
                </Box>
              )}
            </VStack>

            {dong.benPhai}
            <Ionicon name="chevron-forward" size={16} color={theme.TEXT_TERNARY} />
          </Pressable>
        ))}
      </VStack>
    </VStack>
  );
}
