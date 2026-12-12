import { useAtomValue } from 'jotai';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LoadingScreen from 'src/components/LoadingScreen';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import {
  useGetDanhSachMucDong,
  useGetDanhSachNoiLamViec,
  useGetDanhSachQuaTrinhDong,
  useGetThongTinBhxh,
  vungLuongAtom,
} from '../../services';
import ContributionAmountSummary from '../../components/ContributionAmountSummary';
import ContributionTimeline from '../../components/ContributionTimeline';
import InsuranceCheckSection from '../../components/InsuranceCheckSection';
import InsuranceInfoSection from '../../components/InsuranceInfoSection';
import InsuranceSummary from '../../components/InsuranceSummary';
import PeriodSuggestions from '../../components/PeriodSuggestions';
import useKiemTraBhxh from '../../hooks/useKiemTraBhxh';
import {
  goiYQuaTrinhDong,
  tinhBhxhMotLan,
  tinhTienDaDong,
  tinhTroCapThatNghiep,
  tomTatBhxh,
} from '../../utils/socialInsurance';

/**
 * @screen
 * @description Bảo hiểm xã hội: tóm tắt thời gian đóng + tiến độ mốc hưu (chung), 2 tab
 * - Tổng quan: tiền đã đóng (ước tính, kèm modal công thức + modal ước tính rút 1 lần / trợ cấp
 *   thất nghiệp), thông tin sổ/thẻ, quá trình đóng (kèm gián đoạn/trùng), gợi ý từ nơi làm việc
 * - Kiểm tra: đối chiếu nơi làm việc với quá trình + mức đóng (nhãn tab kèm số vấn đề)
 * Mở thẳng tab qua params.tab. Dữ liệu SQLite, nhập tay theo VssID / sổ BHXH. Nút mắt ở header
 * ẩn/hiện mã số + mức lương đóng
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function SocialInsurance() {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const { params } = useAppRoute<'SocialInsurance'>();
  const [tab, setTab] = useState(params?.tab ?? 'tongQuan');
  const kiemTra = useKiemTraBhxh();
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

  // Mở lại màn đang có trong stack với tab khác (vd. từ 1 vấn đề ở tab Kiểm tra) => đổi tab
  useEffect(() => {
    if (params?.tab) setTab(params.tab);
  }, [params?.tab]);

  if (isLoadingThongTin || isLoadingQuaTrinh || isLoadingMucDong || kiemTra.isLoading) {
    return <LoadingScreen />;
  }

  const soVanDe = kiemTra.soCanXuLy + kiemTra.soNenKiemTra;
  const mauVanDe = kiemTra.soCanXuLy ? theme.ERROR : theme.WARNING;
  const dsTab = [
    { key: 'tongQuan' as const, nhan: 'Tổng quan' },
    { key: 'kiemTra' as const, nhan: 'Kiểm tra' },
  ];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        {!!dsQuaTrinh?.length && <InsuranceSummary tomTat={tomTat} />}

        <HStack className="rounded-xl bg-secondary p-1">
          {dsTab.map((item) => {
            const selected = item.key === tab;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setTab(item.key)}
                className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-lg py-2 ${
                  selected ? 'bg-background' : ''
                }`}
              >
                <Text
                  size="sm"
                  className={selected ? 'font-semibold text-foreground' : 'text-muted-foreground'}
                >
                  {item.nhan}
                </Text>
                {item.key === 'kiemTra' && soVanDe > 0 && (
                  <Text
                    size="xs"
                    className="min-w-5 rounded-full px-1.5 text-center font-semibold"
                    style={{
                      backgroundColor: mauVanDe,
                      color: theme.TEXT_ON_STATUS,
                      overflow: 'hidden',
                    }}
                  >
                    {soVanDe}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </HStack>

        {tab === 'tongQuan' ? (
          <VStack space="xl">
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
              Số liệu tính từ dữ liệu bạn nhập, chỉ để tham khảo. Đối chiếu với ứng dụng VssID hoặc
              sổ BHXH.
            </Text>
          </VStack>
        ) : (
          <InsuranceCheckSection kiemTra={kiemTra} />
        )}
      </VStack>
    </ScrollView>
  );
}
