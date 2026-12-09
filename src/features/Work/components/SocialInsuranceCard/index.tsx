import { useMemo } from 'react';
import { Text } from 'src/components/ui/text';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import {
  SO_NAM_DONG_TOI_THIEU_HUU,
  useGetDanhSachQuaTrinhDong,
  useGetThongTinBhxh,
} from '../../services';
import { formatSoThang } from '../../utils';
import { tomTatBhxh } from '../../utils/socialInsurance';
import WorkCard from '../WorkCard';

/**
 * @component
 * @description Card "Bảo hiểm xã hội" ở tab Công việc: thời gian đã đóng, tiến độ tới mốc hưu,
 * hạn thẻ BHYT (đổi màu khi sắp/đã hết hạn)
 */
export default function SocialInsuranceCard() {
  const navigation = useAppNavigation();
  const { data: thongTin } = useGetThongTinBhxh();
  const { data: dsQuaTrinh } = useGetDanhSachQuaTrinhDong();

  const tomTat = useMemo(() => (dsQuaTrinh?.length ? tomTatBhxh(dsQuaTrinh) : null), [dsQuaTrinh]);

  return (
    <WorkCard
      icon="shield-checkmark-outline"
      title="Bảo hiểm xã hội"
      onPress={() => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE)}
    >
      {!tomTat && !thongTin ? (
        'Lưu mã số BHXH và quá trình đóng'
      ) : (
        <>
          {tomTat ? (
            <>
              <Text size="sm" className="text-muted-foreground">
                Đã đóng {formatSoThang(tomTat.tongSoThang)}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                ({tomTat.phanTramMocHuu}% mốc {SO_NAM_DONG_TOI_THIEU_HUU} năm)
              </Text>
            </>
          ) : (
            'Chưa nhập quá trình đóng'
          )}
        </>
      )}
    </WorkCard>
  );
}
