import { useMemo } from 'react';
import { Text } from 'src/components/ui/text';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import useKiemTraBhxh from '../../hooks/useKiemTraBhxh';
import {
  SO_NAM_DONG_TOI_THIEU_HUU,
  useGetDanhSachQuaTrinhDong,
  useGetThongTinBhxh,
} from '../../services';
import { formatSoThang } from '../../utils';
import { tomTatBhxh } from '../../utils/socialInsurance';
import SalaryTabCard from '../SalaryTabCard';

/**
 * @component
 * @description Card "Bảo hiểm xã hội" ở tab Lương: thời gian đã đóng, tiến độ tới mốc hưu,
 * dòng trạng thái kiểm tra quyền lợi khi có vấn đề (đỏ/cam). Có vấn đề cần xử lý => mở thẳng tab
 * Kiểm tra
 */
export default function SocialInsuranceCard() {
  const navigation = useAppNavigation();
  const theme = useAppTheme();
  const { soCanXuLy, soNenKiemTra } = useKiemTraBhxh();
  const { data: thongTin } = useGetThongTinBhxh();
  const { data: dsQuaTrinh } = useGetDanhSachQuaTrinhDong();

  const tomTat = useMemo(() => (dsQuaTrinh?.length ? tomTatBhxh(dsQuaTrinh) : null), [dsQuaTrinh]);

  return (
    <SalaryTabCard
      icon="shield-checkmark-outline"
      title="Bảo hiểm xã hội"
      onPress={() =>
        navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE, {
          tab: soCanXuLy ? 'kiemTra' : 'tongQuan',
        })
      }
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
          {soCanXuLy + soNenKiemTra > 0 && (
            <Text size="sm" style={{ color: soCanXuLy ? theme.ERROR : theme.WARNING }}>
              ⚠{' '}
              {[
                soCanXuLy ? `${soCanXuLy} vấn đề cần xử lý` : '',
                soNenKiemTra ? `${soNenKiemTra} điểm nên kiểm tra` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}
        </>
      )}
    </SalaryTabCard>
  );
}
