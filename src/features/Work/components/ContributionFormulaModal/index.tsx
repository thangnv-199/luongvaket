import { ReactNode } from 'react';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { HE_SO_TRAN_LUONG_DONG, ITyLeDongBen, LUONG_CO_SO, TY_LE_DONG } from '../../services';
import { formatSoTien, isoSangThangHienThi } from '../../utils';
import InfoModal, { InfoBullet, InfoSection } from '../InfoModal';

interface IContributionFormulaModalProps {
  visible: boolean;
  onClose: () => void;
}

/** 1.5 => "1,5%" */
const formatTyLe = (tyLe: number) => `${String(tyLe).replace('.', ',')}%`;

const tongTyLe = (tyLe: ITyLeDongBen) => tyLe.bhxh + tyLe.bhyt + tyLe.bhtn;

const OBang = ({ children, dam }: { children: ReactNode; dam?: boolean }) => (
  <Text size="sm" className={`flex-1 text-right ${dam ? 'font-semibold' : ''}`}>
    {children}
  </Text>
);

/**
 * @component
 * @description Modal mô tả công thức tính tiền đã đóng BHXH/BHYT/BHTN. Bảng tỷ lệ, lương cơ sở
 * lấy thẳng từ SocialInsurance.enum.ts nên luôn khớp với số liệu đang dùng để tính
 */
export default function ContributionFormulaModal({
  visible,
  onClose,
}: IContributionFormulaModalProps) {
  const tyLeHienTai = TY_LE_DONG[TY_LE_DONG.length - 1];
  const luongCoSoHienTai = LUONG_CO_SO[LUONG_CO_SO.length - 1];
  const cacKhoan: { nhan: string; key: keyof ITyLeDongBen }[] = [
    { nhan: 'BHXH', key: 'bhxh' },
    { nhan: 'BHYT', key: 'bhyt' },
    { nhan: 'BHTN', key: 'bhtn' },
  ];

  return (
    <InfoModal visible={visible} onClose={onClose} title="Cách tính tiền đã đóng">
      <InfoSection tieuDe="Công thức mỗi tháng">
        <Box className="rounded-xl bg-primary/10 p-3">
          <Text size="sm" className="text-center font-medium text-primary">
            Tiền đóng = min(Mức lương đóng, {HE_SO_TRAN_LUONG_DONG} × Lương cơ sở) × Tỷ lệ đóng
          </Text>
        </Box>
        <Text size="sm" className="text-muted-foreground">
          Tổng tiền đã đóng = cộng tiền đóng của mọi tháng, mọi giai đoạn. Mức lương đóng, lương cơ
          sở và tỷ lệ đều lấy theo đúng tháng đó.
        </Text>
      </InfoSection>

      <InfoSection tieuDe={`Tỷ lệ đóng hiện hành (từ ${isoSangThangHienThi(tyLeHienTai.tuThang)})`}>
        <VStack className="rounded-xl bg-secondary px-3 py-2">
          <HStack className="py-1">
            <Text size="sm" className="flex-1 text-muted-foreground">
              Khoản
            </Text>
            <OBang>Bạn</OBang>
            <OBang>Công ty</OBang>
          </HStack>
          {cacKhoan.map(({ nhan, key }) => (
            <HStack key={key} className="py-1">
              <Text size="sm" className="flex-1">
                {nhan}
              </Text>
              <OBang>{formatTyLe(tyLeHienTai.nguoiLaoDong[key])}</OBang>
              <OBang>{formatTyLe(tyLeHienTai.congTy[key])}</OBang>
            </HStack>
          ))}
          <HStack className="border-t border-border py-1">
            <Text size="sm" className="flex-1 font-semibold">
              Cộng
            </Text>
            <OBang dam>{formatTyLe(tongTyLe(tyLeHienTai.nguoiLaoDong))}</OBang>
            <OBang dam>{formatTyLe(tongTyLe(tyLeHienTai.congTy))}</OBang>
          </HStack>
        </VStack>
        <Text size="xs" className="text-muted-foreground">
          BHXH phần công ty gồm hưu trí-tử tuất 14%, ốm đau-thai sản 3%, tai nạn lao động-bệnh nghề
          nghiệp 0,5%.
        </Text>
      </InfoSection>

      <InfoSection tieuDe="Tỷ lệ theo thời kỳ (bạn / công ty)">
        {TY_LE_DONG.map((tyLe) => (
          <InfoBullet key={tyLe.tuThang}>
            Từ {isoSangThangHienThi(tyLe.tuThang)}: {formatTyLe(tongTyLe(tyLe.nguoiLaoDong))} /{' '}
            {formatTyLe(tongTyLe(tyLe.congTy))}
          </InfoBullet>
        ))}
        <Text size="xs" className="text-muted-foreground">
          Trước 2007 chưa có nguồn đối chiếu, tạm dùng tỷ lệ năm 2007. BHTN có từ 01/2009.
        </Text>
      </InfoSection>

      <InfoSection tieuDe="Mức trần">
        <InfoBullet>
          Mức lương tính đóng tối đa {HE_SO_TRAN_LUONG_DONG} × lương cơ sở. Hiện tại:{' '}
          {HE_SO_TRAN_LUONG_DONG} × {formatSoTien(luongCoSoHienTai.soTien, true)} ={' '}
          {formatSoTien(luongCoSoHienTai.soTien * HE_SO_TRAN_LUONG_DONG, true)} (từ{' '}
          {isoSangThangHienThi(luongCoSoHienTai.tuThang)}).
        </InfoBullet>
        <InfoBullet>
          Mỗi tháng dùng lương cơ sở của tháng đó. Từ 07/2025 luật gọi là "mức tham chiếu". Trước{' '}
          {isoSangThangHienThi(LUONG_CO_SO[0].tuThang)} không áp trần.
        </InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Tháng được tính">
        <InfoBullet>Giai đoạn đang đóng tính tới hết tháng trước (tháng này chưa trọn).</InfoBullet>
        <InfoBullet>
          Mỗi tháng dùng mức lương đóng gần nhất đã nhập. Tháng trước mức đầu tiên của giai đoạn
          chưa được tính.
        </InfoBullet>
        <InfoBullet>Giai đoạn trùng thời gian (đóng 2 nơi) được cộng cả hai.</InfoBullet>
      </InfoSection>

      <InfoSection tieuDe="Chưa tính">
        <InfoBullet>Trần BHTN theo lương tối thiểu vùng (20 × lương tối thiểu vùng).</InfoBullet>
        <InfoBullet>Doanh nghiệp được giảm tỷ lệ tai nạn lao động xuống 0,3%.</InfoBullet>
        <InfoBullet>Làm tròn tiền theo từng tháng.</InfoBullet>
      </InfoSection>

      <Box className="rounded-xl bg-secondary p-3">
        <Text size="sm" className="text-muted-foreground">
          Đây là ước tính từ dữ liệu bạn nhập, không phải số tiền nhận lại khi rút BHXH 1 lần hay
          lương hưu. Đối chiếu số liệu chính xác trên ứng dụng VssID.
        </Text>
      </Box>
    </InfoModal>
  );
}
