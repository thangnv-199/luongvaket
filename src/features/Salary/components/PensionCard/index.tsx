import { useAtomValue } from 'jotai';
import { Text } from 'src/components/ui/text';
import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import useUocTinhLuongHuu from '../../hooks/useUocTinhLuongHuu';
import { hienLuongAtom, SO_NAM_DONG_TOI_THIEU_HUU } from '../../services';
import { formatSoTien, formatSoThang, isoSangThangHienThi } from '../../utils';
import { formatTuoi } from '../../utils/pension';
import SalaryTabCard from '../SalaryTabCard';

/**
 * @component
 * @description Card "Ước tính lương hưu" ở tab Lương: tháng nghỉ hưu + tuổi, lương hưu ước tính
 * (kịch bản đóng tiếp, đã đủ tuổi => dừng đóng), thời gian còn lại. Thiếu dữ liệu => hướng dẫn
 */
export default function PensionCard() {
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const { uocTinh, thieuThongTin, chuaCoQuaTrinh } = useUocTinhLuongHuu();

  const kichBan = uocTinh ? uocTinh.dongTiep ?? uocTinh.dungDong : null;

  return (
    <SalaryTabCard
      icon="hourglass-outline"
      title="Ước tính lương hưu"
      onPress={() => navigation.navigate(SCREENS_NAME.PENSION_ESTIMATE)}
    >
      {thieuThongTin ? (
        'Nhập ngày sinh và giới tính ở Tài khoản để ước tính'
      ) : chuaCoQuaTrinh || !uocTinh || !kichBan ? (
        'Nhập quá trình đóng BHXH để ước tính'
      ) : (
        <>
          <Text size="sm">
            Nghỉ hưu {isoSangThangHienThi(uocTinh.nghiHuu.thangDuTuoi)} (
            {formatTuoi(uocTinh.nghiHuu.tuoiThang)})
          </Text>
          <Text size="sm" className="text-muted-foreground">
            {kichBan.luongHuu !== null ? (
              <>
                Ước tính{' '}
                <Text size="sm" className="font-semibold text-foreground">
                  {formatSoTien(kichBan.luongHuu, hienLuong)}
                </Text>
                /tháng
              </>
            ) : (
              `Chưa đủ ${SO_NAM_DONG_TOI_THIEU_HUU} năm đóng`
            )}
            {uocTinh.nghiHuu.soThangConLai > 0
              ? ` · còn ${formatSoThang(uocTinh.nghiHuu.soThangConLai)}`
              : ''}
          </Text>
        </>
      )}
    </SalaryTabCard>
  );
}
