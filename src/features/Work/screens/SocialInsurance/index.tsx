import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LoadingScreen from 'src/components/LoadingScreen';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import {
  useGetDanhSachMucDong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachQuaTrinhDong,
  useGetThongTinBhxh,
  vungLuongAtom,
} from '../../services';
import ContributionAmountSummary from '../../components/ContributionAmountSummary';
import ContributionTimeline from '../../components/ContributionTimeline';
import InsuranceInfoSection from '../../components/InsuranceInfoSection';
import InsuranceSummary from '../../components/InsuranceSummary';
import PeriodSuggestions from '../../components/PeriodSuggestions';
import {
  goiYQuaTrinhDong,
  tinhBhxhMotLan,
  tinhTienDaDong,
  tinhTroCapThatNghiep,
  tomTatBhxh,
} from '../../utils/socialInsurance';

/**
 * @screen
 * @description Bảo hiểm xã hội: tóm tắt thời gian đóng + tiến độ mốc hưu, tiền đã đóng (ước
 * tính, kèm modal công thức + modal ước tính rút 1 lần / trợ cấp thất nghiệp), thông tin sổ/thẻ,
 * quá trình đóng (kèm gián đoạn/trùng), gợi ý từ nơi làm việc. Dữ liệu SQLite, nhập tay theo
 * VssID / sổ BHXH. Nút mắt ở header ẩn/hiện mã số + mức lương đóng
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function SocialInsurance() {
  const insets = useSafeAreaInsets();
  const { data: thongTin, isLoading: isLoadingThongTin } = useGetThongTinBhxh();
  const { data: dsQuaTrinh, isLoading: isLoadingQuaTrinh } = useGetDanhSachQuaTrinhDong();
  const { data: dsMucDong, isLoading: isLoadingMucDong } = useGetDanhSachMucDong();
  const { data: dsNoiLamViec } = useGetDanhSachNoiLamViec();
  const vungLuong = useAtomValue(vungLuongAtom);

  const tomTat = useMemo(() => tomTatBhxh(dsQuaTrinh ?? []), [dsQuaTrinh]);
  const tienDaDong = useMemo(
    () => tinhTienDaDong(dsQuaTrinh ?? [], dsMucDong ?? []),
    [dsQuaTrinh, dsMucDong]
  );
  const bhxhMotLan = useMemo(
    () => tinhBhxhMotLan(dsQuaTrinh ?? [], dsMucDong ?? []),
    [dsQuaTrinh, dsMucDong]
  );
  const troCapThatNghiep = useMemo(
    () => tinhTroCapThatNghiep(dsQuaTrinh ?? [], dsMucDong ?? [], vungLuong),
    [dsQuaTrinh, dsMucDong, vungLuong]
  );
  const dsGoiY = useMemo(
    () => goiYQuaTrinhDong(dsNoiLamViec ?? [], dsQuaTrinh ?? []),
    [dsNoiLamViec, dsQuaTrinh]
  );

  if (isLoadingThongTin || isLoadingQuaTrinh || isLoadingMucDong) return <LoadingScreen />;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        {!!dsQuaTrinh?.length && <InsuranceSummary tomTat={tomTat} />}

        <InsuranceInfoSection thongTin={thongTin} />

        {!!dsQuaTrinh?.length && (
          <ContributionAmountSummary
            tienDaDong={tienDaDong}
            bhxhMotLan={bhxhMotLan}
            troCapThatNghiep={troCapThatNghiep}
          />
        )}

        <ContributionTimeline
          dsQuaTrinh={dsQuaTrinh ?? []}
          khoangTrong={tomTat.khoangTrong}
          idTrung={tomTat.idTrung}
          tienTheoQuaTrinh={tienDaDong.theoQuaTrinh}
        />

        <PeriodSuggestions dsGoiY={dsGoiY} />

        <Text size="xs" className="text-center text-muted-foreground">
          Số liệu tính từ dữ liệu bạn nhập, chỉ để tham khảo. Đối chiếu với ứng dụng VssID hoặc sổ
          BHXH.
        </Text>
      </VStack>
    </ScrollView>
  );
}
