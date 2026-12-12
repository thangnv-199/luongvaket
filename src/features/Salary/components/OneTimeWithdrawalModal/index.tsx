import { useAtomValue } from 'jotai';
import { ReactNode } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import {
  HE_SO_TRAN_LUONG_DONG,
  hienLuongAtom,
  IBhxhMotLan,
  MOC_DIEU_KIEN_RUT_MOT_LAN,
  NAM_AP_DUNG_HE_SO,
  SO_NAM_TOI_DA_RUT_MOT_LAN,
  SO_THANG_LUONG_MOI_NAM_TRUOC_2014,
  SO_THANG_LUONG_MOI_NAM_TU_2014,
  SO_THANG_NGHI_DE_RUT,
  TY_LE_DUOI_1_NAM,
} from '../../services';
import { formatSoTien, formatSoThang, isoSangThangHienThi } from '../../utils';
import InfoModal, { InfoBullet, InfoSection } from '../InfoModal';

interface IOneTimeWithdrawalModalProps {
  visible: boolean;
  onClose: () => void;
  data: IBhxhMotLan;
}

/** 2.5 => "2,5" */
const formatSo = (so: number) => String(so).replace('.', ',');

const DongSo = ({ nhan, giaTri }: { nhan: string; giaTri: ReactNode }) => (
  <HStack className="items-start gap-3 py-1">
    <Text size="sm" className="flex-1 text-muted-foreground">
      {nhan}
    </Text>
    <Text size="sm" className="text-right font-medium">
      {giaTri}
    </Text>
  </HStack>
);

const DieuKien = ({ dat, children }: { dat: boolean | null; children: ReactNode }) => {
  const theme = useAppTheme();
  return (
    <HStack className="items-start gap-2">
      <Ionicon
        name={dat ? 'checkmark-circle' : dat === false ? 'close-circle' : 'time-outline'}
        size={18}
        color={dat ? theme.SUCCESS : dat === false ? theme.ERROR : theme.WARNING}
      />
      <Text size="sm" className="flex-1">
        {children}
      </Text>
    </HStack>
  );
};

/**
 * @component
 * @description Modal ước tính tiền BHXH một lần nếu rút ở thời điểm hiện tại: số tiền, phép tính
 * với số liệu của người dùng, điều kiện rút (nghỉ việc 12 tháng), ghi chú cách tính
 */
export default function OneTimeWithdrawalModal({
  visible,
  onClose,
  data,
}: IOneTimeWithdrawalModalProps) {
  const hien = useAtomValue(hienLuongAtom);
  const tien = (soTien: number) => formatSoTien(soTien, hien);
  const leChuyenSang = data.soThangTruoc2014 % 12;
  const daNghiDu = data.soThangDaNghi !== null && data.soThangDaNghi >= SO_THANG_NGHI_DE_RUT;

  return (
    <InfoModal visible={visible} onClose={onClose} title="Rút BHXH một lần">
      <VStack className="items-center gap-1 rounded-xl bg-primary/10 p-4">
        <Text size="sm" className="text-muted-foreground">
          Ước tính nhận được nếu rút bây giờ
        </Text>
        <Text size="3xl" className="font-semibold text-primary">
          {tien(data.soTien)}
        </Text>
      </VStack>

      <InfoSection tieuDe="Tính với dữ liệu của bạn">
        <VStack className="rounded-xl bg-secondary px-3 py-2">
          <DongSo
            nhan={`Bình quân tiền lương tháng đóng (đã điều chỉnh trượt giá, ${data.soThangCoLuong} tháng)`}
            giaTri={tien(data.mucBinhQuan)}
          />
          {data.duoi1Nam ? (
            <>
              <DongSo
                nhan="Tổng tiền lương tháng đã đóng (đã điều chỉnh)"
                giaTri={tien(data.tongLuongDieuChinh)}
              />
              <DongSo
                nhan={`${TY_LE_DUOI_1_NAM}% × tổng tiền lương${
                  data.biGioiHan ? `, tối đa ${SO_THANG_LUONG_MOI_NAM_TU_2014} × bình quân` : ''
                }`}
                giaTri={tien(data.soTien)}
              />
            </>
          ) : (
            <>
              <DongSo
                nhan={`Trước 2014: ${formatSoThang(data.soThangTruoc2014)}`}
                giaTri={`${formatSo(data.soNamTinhTruoc2014)} năm`}
              />
              <DongSo
                nhan={`Từ 2014: ${formatSoThang(data.soThangTu2014)}${
                  leChuyenSang ? ` + ${leChuyenSang} tháng lẻ chuyển sang` : ''
                }`}
                giaTri={`${formatSo(data.soNamTinhTu2014)} năm`}
              />
              {data.soNamTinhTruoc2014 > 0 && (
                <DongSo
                  nhan={`${formatSo(SO_THANG_LUONG_MOI_NAM_TRUOC_2014)} × bình quân × ${formatSo(
                    data.soNamTinhTruoc2014
                  )} năm`}
                  giaTri={tien(
                    SO_THANG_LUONG_MOI_NAM_TRUOC_2014 * data.mucBinhQuan * data.soNamTinhTruoc2014
                  )}
                />
              )}
              <DongSo
                nhan={`${SO_THANG_LUONG_MOI_NAM_TU_2014} × bình quân × ${formatSo(
                  data.soNamTinhTu2014
                )} năm`}
                giaTri={tien(
                  SO_THANG_LUONG_MOI_NAM_TU_2014 * data.mucBinhQuan * data.soNamTinhTu2014
                )}
              />
            </>
          )}
          <HStack className="mt-1 border-t border-border pt-2">
            <Text size="sm" className="flex-1 font-semibold">
              Tổng
            </Text>
            <Text size="sm" className="font-semibold text-primary">
              {tien(data.soTien)}
            </Text>
          </HStack>
        </VStack>
        {data.soThangThieuLuong > 0 && (
          <Text size="sm" className="text-point-orange">
            {data.soThangThieuLuong} tháng chưa có mức lương đóng: vẫn tính thời gian nhưng không
            tính vào bình quân
          </Text>
        )}
      </InfoSection>

      <InfoSection tieuDe="Điều kiện rút khi nghỉ việc">
        <DieuKien dat={data.coThoiGianTruocMoc}>
          Có thời gian đóng trước {isoSangThangHienThi(MOC_DIEU_KIEN_RUT_MOT_LAN)} (người bắt đầu
          đóng từ mốc này không được rút vì nghỉ việc)
        </DieuKien>
        <DieuKien dat={data.duoiSoNamToiDa}>
          Tổng thời gian đóng chưa đủ {SO_NAM_TOI_DA_RUT_MOT_LAN} năm
        </DieuKien>
        <DieuKien dat={data.dangDong ? false : daNghiDu ? true : null}>
          {data.dangDong
            ? `Bạn đang đóng: cần nghỉ ${SO_THANG_NGHI_DE_RUT} tháng không đóng BHXH bắt buộc lẫn tự nguyện`
            : `Đã nghỉ ${data.soThangDaNghi} / ${SO_THANG_NGHI_DE_RUT} tháng không đóng BHXH`}
        </DieuKien>
        <Text size="xs" className="text-muted-foreground">
          Ngoài ra được rút khi: đủ tuổi nghỉ hưu nhưng chưa đủ 15 năm đóng, ra nước ngoài định cư,
          mắc bệnh hiểm nghèo (ung thư, bại liệt, xơ gan mất bù...), suy giảm khả năng lao động từ
          81%.
        </Text>
      </InfoSection>

      <InfoSection tieuDe="Cách tính (Luật BHXH 2024, Điều 70)">
        <Box className="rounded-xl bg-primary/10 p-3">
          <Text size="sm" className="text-center font-medium text-primary">
            Tiền = {formatSo(SO_THANG_LUONG_MOI_NAM_TRUOC_2014)} × Bình quân × Số năm trước 2014 +{' '}
            {SO_THANG_LUONG_MOI_NAM_TU_2014} × Bình quân × Số năm từ 2014
          </Text>
        </Box>
        <InfoBullet>
          Bình quân tiền lương = tổng (lương tháng đóng × hệ số trượt giá năm đó) ÷ số tháng, tính
          trên toàn bộ thời gian đóng (lương do doanh nghiệp trả).
        </InfoBullet>
        <InfoBullet>
          Hệ số trượt giá năm {NAM_AP_DUNG_HE_SO} theo Công văn 340/BHXH-CSXH (cao nhất 5,81 với
          tiền lương trước 1995, từ 2025 là 1). Hệ số công bố lại hằng năm.
        </InfoBullet>
        <InfoBullet>
          Lương tháng tính tối đa {HE_SO_TRAN_LUONG_DONG} × lương cơ sở của tháng đó. Tháng đóng ở 2
          nơi chỉ tính 1 lần, lấy mức cao hơn.
        </InfoBullet>
        <InfoBullet>
          Tháng lẻ: 1–6 tháng tính 0,5 năm, 7–11 tháng tính 1 năm. Tháng lẻ trước 2014 được chuyển
          sang giai đoạn từ 2014.
        </InfoBullet>
        <InfoBullet>
          Đóng chưa đủ 1 năm: nhận {TY_LE_DUOI_1_NAM}% tổng tiền lương tháng đã đóng, tối đa{' '}
          {SO_THANG_LUONG_MOI_NAM_TU_2014} tháng bình quân.
        </InfoBullet>
        <InfoBullet>
          Đang đóng thì tính tới hết tháng trước. Chỉ gồm quỹ hưu trí-tử tuất, không gồm BHYT, BHTN.
        </InfoBullet>
      </InfoSection>

      <Box className="rounded-xl bg-secondary p-3">
        <Text size="sm" className="text-muted-foreground">
          Rút một lần là mất toàn bộ thời gian đã đóng để tính lương hưu sau này. Số tiền là ước
          tính từ dữ liệu bạn nhập; số chính xác do cơ quan BHXH tính khi giải quyết hồ sơ.
        </Text>
      </Box>
    </InfoModal>
  );
}
