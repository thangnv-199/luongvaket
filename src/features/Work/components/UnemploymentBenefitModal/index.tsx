import { useAtom, useAtomValue } from 'jotai';
import { ReactNode } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import {
  EVUNG_LUONG,
  HAN_NOP_HO_SO_TCTN,
  HE_SO_TRAN_TCTN,
  hienLuongAtom,
  ITroCapThatNghiep,
  LUONG_TOI_THIEU_VUNG,
  SO_THANG_BINH_QUAN_TCTN,
  SO_THANG_DONG_CHO_3_THANG,
  SO_THANG_DONG_TOI_THIEU_TCTN,
  SO_THANG_HUONG_TOI_DA,
  SO_THANG_HUONG_TOI_THIEU,
  SO_THANG_XET_DIEU_KIEN_TCTN,
  THANG_BAT_DAU_BHTN,
  TY_LE_TRO_CAP_THAT_NGHIEP,
  VUNG_LUONG_LABEL,
  VUNG_LUONG_MO_TA,
  vungLuongAtom,
} from '../../services';
import { formatLuong, formatSoThang, isoSangThangHienThi } from '../../utils';
import { conHanNopHoSoTroCap } from '../../utils/socialInsurance';
import InfoModal, { InfoBullet, InfoSection } from '../InfoModal';

interface IUnemploymentBenefitModalProps {
  visible: boolean;
  onClose: () => void;
  data: ITroCapThatNghiep;
}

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
 * @description Modal ước tính trợ cấp thất nghiệp nếu nghỉ việc bây giờ (hoặc theo lần nghỉ gần
 * nhất): chọn vùng lương tối thiểu (tính trần), mức hằng tháng, số tháng hưởng, tổng, điều kiện,
 * ghi chú cách tính (Luật Việc làm 2025)
 */
export default function UnemploymentBenefitModal({
  visible,
  onClose,
  data,
}: IUnemploymentBenefitModalProps) {
  const hien = useAtomValue(hienLuongAtom);
  const [vung, setVung] = useAtom(vungLuongAtom);
  const tien = (soTien: number) => formatLuong(soTien, hien);
  const conHan = conHanNopHoSoTroCap(data.soThangDaNghi);
  const luongToiThieuVung = LUONG_TOI_THIEU_VUNG[LUONG_TOI_THIEU_VUNG.length - 1];

  return (
    <InfoModal visible={visible} onClose={onClose} title="Trợ cấp thất nghiệp">
      <VStack className="items-center gap-1 rounded-xl bg-primary/10 p-4">
        <Text size="sm" className="text-center text-muted-foreground">
          {data.dangDong ? 'Ước tính nếu nghỉ việc bây giờ' : 'Ước tính theo lần nghỉ gần nhất'}
        </Text>
        {data.soThangHuong ? (
          <>
            <Text size="3xl" className="font-semibold text-primary">
              {tien(data.tongTien)}
            </Text>
            <Text size="sm" className="text-muted-foreground">
              {tien(data.mucHangThang)}/tháng × {data.soThangHuong} tháng
            </Text>
          </>
        ) : (
          <Text className="text-center font-semibold text-point-orange">
            Chưa đủ {SO_THANG_DONG_TOI_THIEU_TCTN} tháng đóng BHTN để hưởng
          </Text>
        )}
      </VStack>

      <InfoSection tieuDe="Vùng lương tối thiểu nơi làm việc">
        <HStack className="gap-2">
          {Object.values(EVUNG_LUONG)
            .filter((v): v is EVUNG_LUONG => typeof v === 'number')
            .map((item) => {
              const selected = item === vung;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => setVung(item)}
                  className={`flex-1 items-center rounded-lg border py-2 ${
                    selected ? 'border-primary bg-primary/10' : 'border-border'
                  }`}
                >
                  <Text size="sm" className={selected ? 'font-medium text-primary' : ''}>
                    {VUNG_LUONG_LABEL[item]}
                  </Text>
                </Pressable>
              );
            })}
        </HStack>
        {/* Mô tả + mức lương tối thiểu của vùng đang chọn (đổi theo lựa chọn) */}
        <VStack className="gap-1 rounded-xl bg-secondary px-3 py-2.5">
          <Text size="sm" className="font-medium">
            {VUNG_LUONG_LABEL[vung]}: {VUNG_LUONG_MO_TA[vung]}
          </Text>
          <Text size="sm" className="text-muted-foreground">
            Lương tối thiểu {formatLuong(luongToiThieuVung.mucTheoVung[vung], true)}/tháng (từ{' '}
            {isoSangThangHienThi(luongToiThieuVung.tuThang)}) → trần trợ cấp{' '}
            {formatLuong(HE_SO_TRAN_TCTN * luongToiThieuVung.mucTheoVung[vung], true)}/tháng
          </Text>
        </VStack>
        <Text size="xs" className="text-muted-foreground">
          Vùng theo địa bàn nơi làm việc (danh mục trong Nghị định lương tối thiểu vùng), thường ghi
          trong hợp đồng lao động hoặc hỏi công ty. Vùng chỉ ảnh hưởng mức trần.
        </Text>
      </InfoSection>

      <InfoSection tieuDe="Tính với dữ liệu của bạn">
        <VStack className="rounded-xl bg-secondary px-3 py-2">
          <DongSo
            nhan={`Bình quân tiền lương đóng ${data.soThangTinhBinhQuan} tháng gần nhất`}
            giaTri={tien(data.mucBinhQuan)}
          />
          <DongSo
            nhan={`${TY_LE_TRO_CAP_THAT_NGHIEP}% × bình quân`}
            giaTri={tien((data.mucBinhQuan * TY_LE_TRO_CAP_THAT_NGHIEP) / 100)}
          />
          <DongSo
            nhan={`Mức trần: ${HE_SO_TRAN_TCTN} × lương tối thiểu ${
              VUNG_LUONG_LABEL[vung]
            } (tháng ${isoSangThangHienThi(data.thangCuoiDong)})`}
            giaTri={tien(data.mucTran)}
          />
          <DongSo
            nhan={`Mức hằng tháng${data.biGioiHanTran ? ' (bị giới hạn ở mức trần)' : ''}`}
            giaTri={tien(data.mucHangThang)}
          />
          <DongSo
            nhan={`Thời gian đóng BHTN: ${formatSoThang(data.soThangDongBhtn)}`}
            giaTri={`${data.soThangHuong} tháng hưởng`}
          />
          <HStack className="mt-1 border-t border-border pt-2">
            <Text size="sm" className="flex-1 font-semibold">
              Tổng
            </Text>
            <Text size="sm" className="font-semibold text-primary">
              {tien(data.tongTien)}
            </Text>
          </HStack>
        </VStack>
      </InfoSection>

      <InfoSection tieuDe="Điều kiện hưởng">
        <DieuKien dat={data.soThangTrongKyXet >= SO_THANG_DONG_TOI_THIEU_TCTN}>
          Đóng BHTN đủ {SO_THANG_DONG_TOI_THIEU_TCTN} tháng trong {SO_THANG_XET_DIEU_KIEN_TCTN}{' '}
          tháng trước khi nghỉ (bạn có {data.soThangTrongKyXet} tháng)
        </DieuKien>
        <DieuKien dat={conHan}>
          {data.dangDong
            ? `Sau khi nghỉ việc, nộp hồ sơ tại trung tâm dịch vụ việc làm trong ${HAN_NOP_HO_SO_TCTN} tháng`
            : conHan
            ? `Còn hạn nộp hồ sơ (${HAN_NOP_HO_SO_TCTN} tháng kể từ khi nghỉ, đã nghỉ ${data.soThangDaNghi} tháng)`
            : `Đã quá ${HAN_NOP_HO_SO_TCTN} tháng kể từ khi nghỉ: không nộp được cho lần nghỉ này`}
        </DieuKien>
        <Text size="xs" className="text-muted-foreground">
          Không được hưởng nếu đơn phương chấm dứt hợp đồng trái luật, hoặc nghỉ việc khi đã đủ điều
          kiện hưởng lương hưu. Hợp đồng từ 1 đến dưới 12 tháng: cần đủ 12 tháng trong 36 tháng.
        </Text>
      </InfoSection>

      <InfoSection tieuDe="Cách tính (Luật Việc làm 2025, Điều 38–39)">
        <Box className="rounded-xl bg-primary/10 p-3">
          <Text size="sm" className="text-center font-medium text-primary">
            Hằng tháng = min({TY_LE_TRO_CAP_THAT_NGHIEP}% × Bình quân {SO_THANG_BINH_QUAN_TCTN}{' '}
            tháng, {HE_SO_TRAN_TCTN} × Lương tối thiểu vùng)
          </Text>
        </Box>
        <InfoBullet>
          Bình quân tiền lương đóng BHTN của {SO_THANG_BINH_QUAN_TCTN} tháng gần nhất trước khi
          nghỉ. Lương tối thiểu vùng lấy tại tháng cuối cùng đóng.
        </InfoBullet>
        <InfoBullet>
          Đóng {SO_THANG_DONG_TOI_THIEU_TCTN}–{SO_THANG_DONG_CHO_3_THANG} tháng được hưởng{' '}
          {SO_THANG_HUONG_TOI_THIEU} tháng, sau đó mỗi 12 tháng đóng thêm được thêm 1 tháng, tối đa{' '}
          {SO_THANG_HUONG_TOI_DA} tháng.
        </InfoBullet>
        <InfoBullet>
          Thời gian đóng BHTN tính từ {isoSangThangHienThi(THANG_BAT_DAU_BHTN)} (khi bắt đầu có
          BHTN). Tháng đóng ở 2 nơi chỉ tính 1 lần, lấy mức cao hơn. Đang đóng thì tính tới hết
          tháng trước.
        </InfoBullet>
        <InfoBullet>
          Chỉ tính thời gian chưa hưởng trợ cấp: nếu bạn đã từng nhận trợ cấp thất nghiệp, thời gian
          đóng trước lần đó không được tính lại (app chưa trừ phần này).
        </InfoBullet>
        <InfoBullet>Tháng chưa nhập mức lương đóng không tính vào bình quân.</InfoBullet>
      </InfoSection>

      <Box className="rounded-xl bg-secondary p-3">
        <Text size="sm" className="text-muted-foreground">
          Trợ cấp bắt đầu từ ngày làm việc thứ 11 sau khi nộp đủ hồ sơ; trong thời gian hưởng được
          cấp thẻ BHYT. Số tiền là ước tính từ dữ liệu bạn nhập; số chính xác do trung tâm dịch vụ
          việc làm quyết định.
        </Text>
      </Box>
    </InfoModal>
  );
}
