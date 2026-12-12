import {
  LUONG_CO_SO,
  SO_NAM_DONG_TOI_THIEU_HUU,
  SO_THANG_TRO_CAP_MOI_NAM_VUOT,
  TY_LE_HUU,
} from '../../services';
import { formatSoTien } from '../../utils';
import InfoModal, { InfoBullet, InfoSection } from '../InfoModal';

interface IPensionFormulaModalProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * @component
 * @description Modal giải thích cách ước tính lương hưu: tuổi nghỉ hưu, điều kiện, tỷ lệ hưởng,
 * bình quân tiền lương, mức tham chiếu, trợ cấp 1 lần, giả định của 2 kịch bản
 */
export default function PensionFormulaModal({ visible, onClose }: IPensionFormulaModalProps) {
  const mucThamChieu = LUONG_CO_SO[LUONG_CO_SO.length - 1].soTien;
  const { nam, nu, namDuoi20Nam, moiNam, toiDa } = TY_LE_HUU;

  return (
    <InfoModal visible={visible} onClose={onClose} title="Cách ước tính lương hưu">
      <InfoSection tieuDe="Tuổi nghỉ hưu">
        <InfoBullet>
          Theo Bộ luật Lao động 2019: từ 2021 nam 60 tuổi 3 tháng, mỗi năm tăng 3 tháng tới 62 tuổi
          (năm 2028); nữ 55 tuổi 4 tháng, mỗi năm tăng 4 tháng tới 60 tuổi (năm 2035).
        </InfoBullet>
        <InfoBullet>
          Tuổi áp dụng theo năm bạn đủ tuổi. Nghỉ hưu cuối tháng đủ tuổi, hưởng lương hưu từ tháng
          sau.
        </InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Điều kiện">
        <InfoBullet>
          Đủ tuổi nghỉ hưu và đóng BHXH bắt buộc từ {SO_NAM_DONG_TOI_THIEU_HUU} năm trở lên (Luật
          BHXH 2024).
        </InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Tỷ lệ hưởng">
        <InfoBullet>
          Nữ: {nu.soNamMoc} năm được {nu.tyLeMoc}%, mỗi năm thêm +{moiNam}%.
        </InfoBullet>
        <InfoBullet>
          Nam: {nam.soNamMoc} năm được {nam.tyLeMoc}%, mỗi năm thêm +{moiNam}%. Đóng từ{' '}
          {namDuoi20Nam.soNamMoc} tới dưới {nam.soNamMoc} năm: {namDuoi20Nam.soNamMoc} năm được{' '}
          {namDuoi20Nam.tyLeMoc}%, mỗi năm thêm +{namDuoi20Nam.moiNam}%.
        </InfoBullet>
        <InfoBullet>
          Tối đa {toiDa}%. Tháng lẻ: 1–6 tháng tính nửa năm, 7–11 tháng tính 1 năm.
        </InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Lương hưu hằng tháng">
        <InfoBullet>Lương hưu = tỷ lệ hưởng × bình quân tiền lương tháng đóng BHXH.</InfoBullet>
        <InfoBullet>
          Bình quân lấy trên toàn bộ thời gian đóng, mỗi tháng đã điều chỉnh theo hệ số trượt giá
          của năm đó. Tháng chưa nhập mức đóng không được tính vào bình quân.
        </InfoBullet>
        <InfoBullet>
          Không thấp hơn mức tham chiếu, hiện là {formatSoTien(mucThamChieu, true)}.
        </InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Trợ cấp 1 lần khi nghỉ hưu">
        <InfoBullet>
          Đóng vượt số năm đạt {toiDa}% (nữ {nu.soNamMoc + (toiDa - nu.tyLeMoc) / moiNam} năm, nam{' '}
          {nam.soNamMoc + (toiDa - nam.tyLeMoc) / moiNam} năm): mỗi năm vượt được{' '}
          {String(SO_THANG_TRO_CAP_MOI_NAM_VUOT).replace('.', ',')} tháng bình quân tiền lương.
        </InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Giả định của 2 kịch bản">
        <InfoBullet>
          Đóng tiếp: đóng liên tục từ tháng này tới hết tháng đủ tuổi với mức lương đóng gần nhất,
          mỗi năm tăng theo % giả định bạn chọn.
        </InfoBullet>
        <InfoBullet>Dừng đóng: chỉ tính thời gian đã đóng tới tháng trước.</InfoBullet>
        <InfoBullet>
          Các tháng trong tương lai tính theo giá trị tiền hiện nay (không dự đoán trượt giá), mức
          tham chiếu và trần lương đóng giữ như hiện tại. Kết quả chỉ để tham khảo.
        </InfoBullet>
      </InfoSection>
    </InfoModal>
  );
}
