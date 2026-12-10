import { Text } from 'src/components/ui/text';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import useKiemTraBhxh from '../../hooks/useKiemTraBhxh';
import { EMUC_DO_VAN_DE } from '../../services';
import WorkCard from '../WorkCard';

/**
 * @component
 * @description Card "Kiểm tra quyền lợi BHXH" ở tab Công việc: số vấn đề cần xử lý / nên kiểm tra
 * (không tính vấn đề đã bỏ qua), không có => báo không phát hiện bất thường. Thiếu dữ liệu => hướng dẫn
 */
export default function InsuranceCheckCard() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const { duDuLieu, dsMo, chuaCoNoiLamViec } = useKiemTraBhxh();

  const soCanXuLy = dsMo.filter((item) => item.mucDo === EMUC_DO_VAN_DE.CAN_XU_LY).length;
  const soNenKiemTra = dsMo.filter((item) => item.mucDo === EMUC_DO_VAN_DE.NEN_KIEM_TRA).length;

  return (
    <WorkCard
      icon="shield-checkmark-outline"
      title="Kiểm tra quyền lợi BHXH"
      onPress={() => navigation.navigate(SCREENS_NAME.INSURANCE_CHECK)}
    >
      {!duDuLieu ? (
        chuaCoNoiLamViec ? (
          'Nhập nơi làm việc và quá trình đóng BHXH để đối chiếu'
        ) : (
          'Nhập quá trình đóng BHXH để đối chiếu với nơi làm việc'
        )
      ) : soCanXuLy || soNenKiemTra ? (
        <Text size="sm" style={{ color: soCanXuLy ? theme.ERROR : theme.WARNING }}>
          {[
            soCanXuLy ? `${soCanXuLy} vấn đề cần xử lý` : '',
            soNenKiemTra ? `${soNenKiemTra} điểm nên kiểm tra` : '',
          ]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      ) : (
        <Text size="sm" style={{ color: theme.SUCCESS }}>
          Không phát hiện bất thường
        </Text>
      )}
    </WorkCard>
  );
}
