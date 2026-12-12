import { useAtomValue } from 'jotai';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EmptyData from 'src/components/EmptyData';
import LoadingScreen from 'src/components/LoadingScreen';
import { Box } from 'src/components/ui/box';
import { Fab, FabIcon } from 'src/components/ui/fab';
import { HStack } from 'src/components/ui/hstack';
import { AddIcon } from 'src/components/ui/icon';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import CareerTimelineSection from '../../components/CareerTimelineSection';
import CompanyTimelineItem from '../../components/CompanyTimelineItem';
import WorkplaceSummary from '../../components/WorkplaceSummary';
import useTimelineSuNghiep from '../../hooks/useTimelineSuNghiep';
import {
  hienLuongAtom,
  INoiLamViec,
  useGetDanhSachMucLuong,
  useGetDanhSachNoiLamViec,
} from '../../services';
import { nhomLuongTheoViTri, nhomTheoCongTy, tomTatCongViec, tomTatLuong } from '../../utils';

type ITab = 'congTy' | 'cotMoc';

const DS_TAB: { key: ITab; nhan: string }[] = [
  { key: 'congTy', nhan: 'Công ty' },
  { key: 'cotMoc', nhan: 'Cột mốc' },
];

/**
 * @screen
 * @description Nơi làm việc: tóm tắt chung + 2 tab
 * - Công ty: dòng thời gian các công ty kèm vị trí, lương (bấm vị trí để sửa)
 * - Cột mốc: timeline sự nghiệp tự tạo từ dữ liệu (vào công ty, đổi vị trí, tăng lương, thưởng,
 *   thâm niên...) + mốc tự thêm
 * Nút + theo tab: thêm nơi làm việc / thêm mốc. Nút mắt ở header hiện/ẩn số tiền
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function WorkplaceList() {
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'WorkplaceList'>();
  const [tab, setTab] = useState<ITab>(params?.tab ?? 'congTy');

  const hienLuong = useAtomValue(hienLuongAtom);
  const { data: danhSach, isLoading } = useGetDanhSachNoiLamViec();
  const { data: dsLuong, isLoading: isLoadingLuong } = useGetDanhSachMucLuong();
  const timeline = useTimelineSuNghiep();

  const nhomCongTy = useMemo(() => nhomTheoCongTy(danhSach ?? []), [danhSach]);
  const tomTat = useMemo(() => (danhSach?.length ? tomTatCongViec(danhSach) : null), [danhSach]);
  const luongTheoViTri = useMemo(() => nhomLuongTheoViTri(dsLuong ?? []), [dsLuong]);
  const tomTatLuongData = useMemo(
    () => tomTatLuong(danhSach ?? [], dsLuong ?? []),
    [danhSach, dsLuong]
  );

  const handlePressViTri = useCallback(
    (item: INoiLamViec) =>
      navigation.navigate(SCREENS_NAME.WORKPLACE_FORM, { noiLamViecId: item.id }),
    [navigation]
  );

  if (isLoading || isLoadingLuong || timeline.isLoading) return <LoadingScreen />;

  return (
    <Box className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16, paddingBottom: insets.bottom + 96 }}
        showsVerticalScrollIndicator={false}
      >
        {!!tomTat && (
          <Box className="mb-5">
            <WorkplaceSummary tomTat={tomTat} tomTatLuong={tomTatLuongData} />
          </Box>
        )}

        <HStack className="mb-5 rounded-xl bg-secondary p-1">
          {DS_TAB.map((item) => {
            const selected = item.key === tab;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setTab(item.key)}
                className={`flex-1 items-center rounded-lg py-2 ${selected ? 'bg-background' : ''}`}
              >
                <Text
                  size="sm"
                  className={selected ? 'font-semibold text-foreground' : 'text-muted-foreground'}
                >
                  {item.nhan}
                </Text>
              </Pressable>
            );
          })}
        </HStack>

        {tab === 'congTy' ? (
          nhomCongTy.length ? (
            nhomCongTy.map((item, index) => (
              <CompanyTimelineItem
                key={item.viTri[0].id}
                data={item}
                isFirst={index === 0}
                isLast={index === nhomCongTy.length - 1}
                luongTheoViTri={luongTheoViTri}
                hienLuong={hienLuong}
                onPressViTri={handlePressViTri}
              />
            ))
          ) : (
            <EmptyData message="Chưa có nơi làm việc nào" />
          )
        ) : (
          <CareerTimelineSection
            dsMoc={timeline.dsMoc}
            tomTat={timeline.tomTat}
            hienLuong={hienLuong}
          />
        )}
      </ScrollView>

      <Fab
        size="lg"
        placement="bottom right"
        className="h-14 w-14 p-0"
        style={{ marginBottom: insets.bottom }}
        accessibilityLabel={tab === 'congTy' ? 'Thêm nơi làm việc' : 'Thêm mốc'}
        onPress={() =>
          navigation.navigate(
            tab === 'congTy' ? SCREENS_NAME.WORKPLACE_FORM : SCREENS_NAME.CAREER_MILESTONE_FORM
          )
        }
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </Box>
  );
}
