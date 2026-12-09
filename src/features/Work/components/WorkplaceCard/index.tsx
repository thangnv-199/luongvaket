import { useMemo } from 'react';
import { Text } from 'src/components/ui/text';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import { useGetDanhSachNoiLamViec } from '../../services';
import { formatSoThang, tomTatCongViec } from '../../utils';
import WorkCard from '../WorkCard';

/**
 * @component
 * @description Card "Nơi làm việc" ở tab Công việc: tóm tắt nơi đang làm + tổng thời gian
 */
export default function WorkplaceCard() {
  const navigation = useAppNavigation();
  const { data: danhSach } = useGetDanhSachNoiLamViec();

  const tomTat = useMemo(() => (danhSach?.length ? tomTatCongViec(danhSach) : null), [danhSach]);
  const hienTai = tomTat?.hienTai[0];

  return (
    <WorkCard
      icon="briefcase-outline"
      title="Nơi làm việc"
      onPress={() => navigation.navigate(SCREENS_NAME.WORKPLACE_LIST)}
    >
      {!tomTat ? (
        'Lưu lại các công ty bạn đã làm việc'
      ) : (
        <>
          {!!hienTai && (
            <Text size="sm" numberOfLines={1}>
              {hienTai.chucDanh} · {hienTai.tenCongTy}
            </Text>
          )}
          <Text size="sm" className="text-muted-foreground">
            {tomTat.soCongTy} công ty · {formatSoThang(tomTat.tongSoThang)}
          </Text>
        </>
      )}
    </WorkCard>
  );
}
