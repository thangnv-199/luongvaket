import { useAtomValue } from 'jotai';
import { Fragment, useMemo } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import {
  hienLuongAtom,
  IKhoangTrongBhxh,
  ITienDaDong,
  IQuaTrinhDongBhxh,
  useGetDanhSachMucDong,
} from '../../services';
import { formatKhoangThoiGian, formatSoTien, formatSoThang, tongSoThang } from '../../utils';
import { nhomMucDongTheoQuaTrinh } from '../../utils/socialInsurance';

interface IContributionTimelineProps {
  dsQuaTrinh: IQuaTrinhDongBhxh[]; // mới nhất trước
  khoangTrong: IKhoangTrongBhxh[];
  idTrung: Set<number>;
  tienTheoQuaTrinh: ITienDaDong['theoQuaTrinh'];
}

type IDong =
  | { loai: 'giaiDoan'; data: IQuaTrinhDongBhxh }
  | { loai: 'khoangTrong'; data: IKhoangTrongBhxh };

/**
 * @component
 * @description Mục "Quá trình đóng": các giai đoạn đóng (mới nhất trước) xen dòng gián đoạn giữa
 * các giai đoạn, đánh dấu giai đoạn trùng thời gian, mức đóng mới nhất (+ số lần thay đổi).
 * và tiền đã đóng của giai đoạn. Bấm 1 giai đoạn để sửa
 */
export default function ContributionTimeline({
  dsQuaTrinh,
  khoangTrong,
  idTrung,
  tienTheoQuaTrinh,
}: IContributionTimelineProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hien = useAtomValue(hienLuongAtom);
  const { data: dsMucDong } = useGetDanhSachMucDong();
  const mucDongTheoQuaTrinh = useMemo(() => nhomMucDongTheoQuaTrinh(dsMucDong ?? []), [dsMucDong]);

  // Không tháng nào của khoảng trống nằm trong giai đoạn nào => sắp theo tháng bắt đầu là đúng thứ tự
  const dsDong = useMemo<IDong[]>(
    () =>
      [
        ...dsQuaTrinh.map((data) => ({ loai: 'giaiDoan' as const, data })),
        ...khoangTrong.map((data) => ({ loai: 'khoangTrong' as const, data })),
      ].sort((a, b) => b.data.batDau.localeCompare(a.data.batDau)),
    [dsQuaTrinh, khoangTrong]
  );

  return (
    <VStack space="sm">
      <Text className="font-semibold text-muted-foreground">Quá trình đóng</Text>

      <VStack className="rounded-xl bg-secondary px-4 py-1">
        {dsDong.map((dong) => {
          if (dong.loai === 'khoangTrong') {
            const { batDau, ketThuc, soThang } = dong.data;
            return (
              <Fragment key={`trong-${batDau}`}>
                <HStack className="items-center gap-2 py-2.5">
                  <Ionicon name="alert-circle-outline" size={18} color={theme.WARNING} />
                  <Text size="sm" className="flex-1 text-point-orange">
                    Gián đoạn {formatSoThang(soThang)} ({formatKhoangThoiGian({ batDau, ketThuc })})
                  </Text>
                </HStack>
                <Divider className="opacity-50" />
              </Fragment>
            );
          }

          const item = dong.data;
          const dsMucDongItem = mucDongTheoQuaTrinh.get(item.id) ?? [];
          const tien = tienTheoQuaTrinh.get(item.id);
          return (
            <Fragment key={item.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sửa quá trình đóng tại ${item.donVi}`}
                onPress={() =>
                  navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_PERIOD_FORM, {
                    quaTrinhDongId: item.id,
                  })
                }
                className="gap-0.5 py-2.5 active:opacity-60"
              >
                <HStack className="items-center gap-2">
                  <Text className="flex-1 font-medium" numberOfLines={1}>
                    {item.donVi}
                  </Text>
                  <Text size="sm" className="text-muted-foreground">
                    {formatSoThang(tongSoThang([item]))}
                  </Text>
                </HStack>
                <Text size="sm" className="text-muted-foreground">
                  {formatKhoangThoiGian(item)}
                  {!!dsMucDongItem.length && ` · ${formatSoTien(dsMucDongItem[0].soTien, hien)}`}
                  {dsMucDongItem.length > 1 && ` (${dsMucDongItem.length} mức)`}
                </Text>
                {!!tien && tien.nguoiLaoDong > 0 && (
                  <Text size="xs" className="text-muted-foreground">
                    Đã đóng: bạn {formatSoTien(tien.nguoiLaoDong, hien)} · công ty{' '}
                    {formatSoTien(tien.congTy, hien)}
                  </Text>
                )}
                {idTrung.has(item.id) && (
                  <Text size="sm" className="text-point-orange">
                    Trùng thời gian với giai đoạn khác
                  </Text>
                )}
              </Pressable>
              <Divider className="opacity-50" />
            </Fragment>
          );
        })}

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_PERIOD_FORM)}
          className="flex-row items-center gap-2 py-3 active:opacity-60"
        >
          <Ionicon name="add-circle-outline" size={20} color={theme.PRIMARY} />
          <Text className="font-medium text-primary">Thêm quá trình đóng</Text>
        </Pressable>
      </VStack>
    </VStack>
  );
}
