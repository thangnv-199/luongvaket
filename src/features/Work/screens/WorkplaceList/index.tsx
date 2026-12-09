import { useCallback, useMemo } from 'react';
import { FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EmptyData from 'src/components/EmptyData';
import LoadingScreen from 'src/components/LoadingScreen';
import { Box } from 'src/components/ui/box';
import { Fab, FabIcon } from 'src/components/ui/fab';
import { AddIcon } from 'src/components/ui/icon';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import CompanyTimelineItem from '../../components/CompanyTimelineItem';
import WorkplaceSummary from '../../components/WorkplaceSummary';
import { INoiLamViec, useGetDanhSachNoiLamViec } from '../../services';
import { nhomTheoCongTy, tomTatCongViec } from '../../utils';

/**
 * @screen
 * @description Nơi làm việc: tóm tắt + dòng thời gian các công ty (SQLite). Mở từ tab Công việc
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function WorkplaceList() {
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();

  const { data: danhSach, isLoading } = useGetDanhSachNoiLamViec();

  const nhomCongTy = useMemo(() => nhomTheoCongTy(danhSach ?? []), [danhSach]);
  const tomTat = useMemo(() => (danhSach?.length ? tomTatCongViec(danhSach) : null), [danhSach]);

  const handlePressViTri = useCallback(
    (item: INoiLamViec) =>
      navigation.navigate(SCREENS_NAME.WORKPLACE_FORM, { noiLamViecId: item.id }),
    [navigation]
  );

  if (isLoading) return <LoadingScreen />;

  return (
    <Box className="flex-1 bg-background">
      <FlatList
        data={nhomCongTy}
        keyExtractor={(item) => String(item.viTri[0].id)}
        renderItem={({ item, index }) => (
          <CompanyTimelineItem
            data={item}
            isFirst={index === 0}
            isLast={index === nhomCongTy.length - 1}
            onPressViTri={handlePressViTri}
          />
        )}
        ListHeaderComponent={
          tomTat ? (
            <Box className="mb-5">
              <WorkplaceSummary tomTat={tomTat} />
            </Box>
          ) : undefined
        }
        ListEmptyComponent={<EmptyData message="Chưa có nơi làm việc nào" />}
        contentContainerStyle={{ flexGrow: 1, padding: 16, paddingBottom: insets.bottom + 96 }}
        showsVerticalScrollIndicator={false}
      />

      <Fab
        size="lg"
        placement="bottom right"
        className="h-14 w-14 p-0"
        style={{ marginBottom: insets.bottom }}
        accessibilityLabel="Thêm nơi làm việc"
        onPress={() => navigation.navigate(SCREENS_NAME.WORKPLACE_FORM)}
      >
        <FabIcon as={AddIcon} />
      </Fab>
    </Box>
  );
}
