import { useAtomValue, useSetAtom } from 'jotai';
import moment from 'moment';
import { useState } from 'react';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Button, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { DATE_FORMAT, DATE_ISO_FORMAT, SCREENS_NAME } from 'src/constants';
import {
  ELOAI_VAN_DE_BHXH,
  EMUC_DO_VAN_DE,
  hienLuongAtom,
  IVanDeBhxh,
  MUC_DO_VAN_DE_LABEL,
  VUNG_LUONG_LABEL,
  vanDeDaBoQuaAtom,
} from '../../services';
import { formatLuong, formatSoThang, isoSangThangHienThi } from '../../utils';
import { moTaTrangThaiTheBhyt } from '../../utils/socialInsurance';
import { InfoBullet } from '../InfoModal';

type IAppNavigation = ReturnType<typeof useAppNavigation>;

interface INoiDungVanDe {
  tieuDe: string;
  moTa: string;
  nenLam: string[];
  hanhDong: { nhan: string; onPress: () => void };
}

const TRA_VSSID =
  'Tra cứu quá trình đóng trên ứng dụng VssID để đối chiếu (thường cập nhật chậm 1–2 tháng)';
const PHAN_ANH =
  'Không được giải quyết: phản ánh tới Thanh tra lao động (Sở Nội vụ) hoặc cơ quan BHXH nơi công ty đóng';

const khoang = (tu: string, den: string, soThang: number) =>
  tu === den
    ? `tháng ${isoSangThangHienThi(tu)}`
    : `${isoSangThangHienThi(tu)} – ${isoSangThangHienThi(den)} (${formatSoThang(soThang)})`;

/** Tiêu đề, mô tả, việc nên làm và nút sửa dữ liệu theo loại vấn đề */
const noiDungVanDe = (
  vanDe: IVanDeBhxh,
  hienLuong: boolean,
  navigation: IAppNavigation
): INoiDungVanDe => {
  const suaQuaTrinh = (quaTrinhDongId: number) => ({
    nhan: 'Sửa quá trình đóng',
    onPress: () =>
      navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_PERIOD_FORM, { quaTrinhDongId }),
  });
  const suaThongTin = {
    nhan: 'Sửa thông tin sổ / thẻ',
    onPress: () => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_INFO_FORM),
  };

  switch (vanDe.loai) {
    case ELOAI_VAN_DE_BHXH.KHONG_DONG:
    case ELOAI_VAN_DE_BHXH.THU_VIEC: {
      const thuViec = vanDe.loai === ELOAI_VAN_DE_BHXH.THU_VIEC;
      return {
        tieuDe: thuViec ? 'Chưa đóng BHXH đầu công việc' : 'Đi làm nhưng không có quá trình đóng',
        moTa:
          `${vanDe.tenCongTy}: ${khoang(
            vanDe.tu,
            vanDe.den,
            vanDe.soThang
          )} không thuộc giai đoạn đóng BHXH nào` +
          (thuViec
            ? ', có thể là thời gian thử việc.'
            : vanDe.ganDay
            ? '. Có thể do công ty chưa báo tăng hoặc VssID chưa cập nhật.'
            : '.'),
        nenLam: [
          'Nếu đã đóng nhưng chưa nhập: thêm quá trình đóng cho khoảng này',
          TRA_VSSID,
          ...(thuViec
            ? [
                'Thử việc ghi trong hợp đồng lao động (không phải hợp đồng thử việc riêng) vẫn phải đóng BHXH',
              ]
            : [
                'Nếu đúng là không đóng: hỏi phòng nhân sự, yêu cầu truy đóng (công ty phải nộp cả tiền lãi chậm đóng)',
                PHAN_ANH,
              ]),
        ],
        hanhDong: {
          nhan: 'Thêm quá trình đóng',
          onPress: () =>
            navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE_PERIOD_FORM, {
              goiY: {
                noiLamViecId: vanDe.noiLamViecId,
                donVi: vanDe.tenCongTy,
                batDau: vanDe.tu,
                ketThuc: vanDe.den,
              },
            }),
        },
      };
    }
    case ELOAI_VAN_DE_BHXH.DUOI_TOI_THIEU:
      return {
        tieuDe: 'Mức đóng thấp hơn lương tối thiểu vùng',
        moTa: `${vanDe.donVi}: ${khoang(
          vanDe.tu,
          vanDe.den,
          vanDe.soThang
        )} đóng trên ${formatLuong(vanDe.mucDong, hienLuong)}, thấp hơn mức tối thiểu ${
          VUNG_LUONG_LABEL[vanDe.vung]
        } ${formatLuong(vanDe.mucToiThieu, hienLuong)}.`,
        nenLam: [
          'Kiểm tra lại mức đóng đã nhập và vùng lương của nơi làm việc (theo địa bàn công ty hoạt động)',
          'Tiền lương đóng BHXH không được thấp hơn lương tối thiểu vùng: đề nghị công ty điều chỉnh và truy đóng phần chênh lệch',
          PHAN_ANH,
        ],
        hanhDong: suaQuaTrinh(vanDe.quaTrinhDongId),
      };
    case ELOAI_VAN_DE_BHXH.CHUA_BAO_GIAM:
      return {
        tieuDe: 'Đã nghỉ nhưng quá trình đóng chưa kết thúc',
        moTa: `Nghỉ ở ${vanDe.donVi} sau tháng ${isoSangThangHienThi(
          vanDe.thangNghi
        )} nhưng quá trình đóng ${
          vanDe.ketThucDong
            ? `kéo dài tới ${isoSangThangHienThi(vanDe.ketThucDong)}`
            : 'vẫn đang mở'
        }.`,
        nenLam: [
          'Nếu chỉ do chưa nhập tháng kết thúc: sửa quá trình đóng',
          TRA_VSSID,
          'Công ty chưa báo giảm thì không chốt được sổ, khó hưởng trợ cấp thất nghiệp hay đóng tiếp ở nơi mới: yêu cầu công ty báo giảm, chốt sổ',
        ],
        hanhDong: suaQuaTrinh(vanDe.quaTrinhDongId),
      };
    case ELOAI_VAN_DE_BHXH.DONG_THAP:
      return {
        tieuDe: 'Mức đóng thấp so với lương',
        moTa: `${vanDe.donVi}: ${khoang(vanDe.tu, vanDe.den, vanDe.soThang)} mức đóng ${formatLuong(
          vanDe.mucDong,
          hienLuong
        )} chỉ khoảng ${vanDe.tyLe}% lương gross ước tính ${formatLuong(
          vanDe.grossUocTinh,
          hienLuong
        )} (từ lương thực nhận). Quỹ BHXH nhận ít hơn khoảng ${formatLuong(
          vanDe.chenhLechMoiThang,
          hienLuong
        )}/tháng (cả bạn và công ty).`,
        nenLam: [
          'Lương đóng BHXH gồm mức lương, phụ cấp lương và các khoản bổ sung trả cố định cùng kỳ trả lương; thưởng, tiền ăn ca, xăng xe, điện thoại... không phải đóng',
          'Đóng thấp làm giảm lương hưu, trợ cấp thất nghiệp, thai sản, ốm đau',
          'Hỏi phòng nhân sự về cơ cấu lương trong hợp đồng; thấy sai có thể phản ánh tới Thanh tra lao động',
        ],
        hanhDong: suaQuaTrinh(vanDe.quaTrinhDongId),
      };
    case ELOAI_VAN_DE_BHXH.THIEU_MUC_DONG:
      return {
        tieuDe: 'Chưa nhập mức lương đóng',
        moTa: `${vanDe.soThang} tháng đã đóng nhưng chưa có mức đóng nên chưa kiểm tra được mức đóng các tháng này.`,
        nenLam: ['Xem mức lương đóng từng giai đoạn trên VssID rồi nhập vào quá trình đóng'],
        hanhDong: {
          nhan: 'Đi tới Bảo hiểm xã hội',
          onPress: () => navigation.navigate(SCREENS_NAME.SOCIAL_INSURANCE),
        },
      };
    case ELOAI_VAN_DE_BHXH.CHUA_CO_MA_SO:
      return {
        tieuDe: 'Chưa nhập mã số BHXH',
        moTa: 'Mã số BHXH dùng để tra cứu quá trình đóng trên VssID hoặc Cổng dịch vụ công khi cần đối chiếu.',
        nenLam: ['Mã số in trên sổ BHXH / thẻ BHYT, hoặc xem trong ứng dụng VssID'],
        hanhDong: suaThongTin,
      };
    case ELOAI_VAN_DE_BHXH.THE_BHYT:
      return {
        tieuDe: vanDe.hetHan ? 'Thẻ BHYT đã hết hạn' : 'Thẻ BHYT sắp hết hạn',
        moTa: `Hạn thẻ ${moment(vanDe.hanThe, DATE_ISO_FORMAT).format(
          DATE_FORMAT
        )} · ${moTaTrangThaiTheBhyt(vanDe)}.`,
        nenLam: [
          'Đang đi làm: thẻ do công ty gia hạn, kiểm tra thẻ mới trên VssID',
          'Đã nghỉ việc: tham gia BHYT hộ gia đình hoặc theo diện khác để không gián đoạn quyền lợi',
        ],
        hanhDong: { ...suaThongTin, nhan: 'Cập nhật hạn thẻ' },
      };
  }
};

const ICON_MUC_DO: Record<EMUC_DO_VAN_DE, IoniconProps['name']> = {
  [EMUC_DO_VAN_DE.CAN_XU_LY]: 'alert-circle',
  [EMUC_DO_VAN_DE.NEN_KIEM_TRA]: 'warning',
  [EMUC_DO_VAN_DE.THONG_TIN]: 'information-circle',
};

/**
 * @component
 * @description 1 vấn đề kiểm tra quyền lợi BHXH: mức độ, tiêu đề, mô tả (số tiền theo nút mắt),
 * bấm để mở "Nên làm gì"; nút sửa dữ liệu + "Đã kiểm tra, bỏ qua" / "Khôi phục"
 */
export default function InsuranceIssueItem({
  vanDe,
  daBoQua = false,
}: {
  vanDe: IVanDeBhxh;
  daBoQua?: boolean;
}) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const hienLuong = useAtomValue(hienLuongAtom);
  const setBoQua = useSetAtom(vanDeDaBoQuaAtom);
  const [moRong, setMoRong] = useState(false);

  const noiDung = noiDungVanDe(vanDe, hienLuong, navigation);
  const mauMucDo = {
    [EMUC_DO_VAN_DE.CAN_XU_LY]: theme.ERROR,
    [EMUC_DO_VAN_DE.NEN_KIEM_TRA]: theme.WARNING,
    [EMUC_DO_VAN_DE.THONG_TIN]: theme.PRIMARY,
  }[vanDe.mucDo];

  return (
    <VStack className={`gap-3 rounded-2xl bg-secondary p-4 ${daBoQua ? 'opacity-60' : ''}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: moRong }}
        onPress={() => setMoRong((value) => !value)}
        className="gap-1.5 active:opacity-70"
      >
        <HStack className="items-center gap-2">
          <Ionicon name={ICON_MUC_DO[vanDe.mucDo]} size={20} color={mauMucDo} />
          <Text className="flex-1 font-semibold">{noiDung.tieuDe}</Text>
          <Ionicon
            name={moRong ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={theme.TEXT_TERNARY}
          />
        </HStack>
        <Text size="xs" className="font-medium" style={{ color: mauMucDo }}>
          {MUC_DO_VAN_DE_LABEL[vanDe.mucDo]}
        </Text>
        <Text size="sm" className="text-muted-foreground">
          {noiDung.moTa}
        </Text>
      </Pressable>

      {moRong && (
        <VStack className="gap-1.5">
          <Text size="sm" className="font-semibold">
            Nên làm gì
          </Text>
          {noiDung.nenLam.map((item) => (
            <InfoBullet key={item}>{item}</InfoBullet>
          ))}
        </VStack>
      )}

      <HStack className="gap-2">
        {!daBoQua && (
          <Button variant="outline" size="sm" className="flex-1" onPress={noiDung.hanhDong.onPress}>
            <ButtonText>{noiDung.hanhDong.nhan}</ButtonText>
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="flex-1"
          onPress={() => setBoQua({ key: vanDe.key, boQua: !daBoQua })}
        >
          <ButtonText className="text-muted-foreground">
            {daBoQua ? 'Khôi phục' : 'Đã kiểm tra, bỏ qua'}
          </ButtonText>
        </Button>
      </HStack>
    </VStack>
  );
}
