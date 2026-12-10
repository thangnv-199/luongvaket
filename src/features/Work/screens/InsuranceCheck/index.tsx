import { useAtomValue } from 'jotai';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import LoadingScreen from 'src/components/LoadingScreen';
import { Button, ButtonText } from 'src/components/ui/button';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import InsuranceIssueItem from '../../components/InsuranceIssueItem';
import useKiemTraBhxh from '../../hooks/useKiemTraBhxh';
import {
  ELOAI_VAN_DE_BHXH,
  EMUC_DO_VAN_DE,
  hienLuongAtom,
  MUC_DO_VAN_DE_LABEL,
  TY_LE_DONG_THAP_CANH_BAO,
} from '../../services';
import { formatLuong } from '../../utils';

/**
 * @screen
 * @description Kiểm tra quyền lợi BHXH: đối chiếu nơi làm việc (thời gian, vùng lương, lương thực
 * nhận) với quá trình + mức đóng BHXH, liệt kê vấn đề theo mức độ (cần xử lý / nên kiểm tra /
 * thông tin), ảnh hưởng tới lương hưu khi đóng thấp, mục "Đã bỏ qua" thu gọn. Nút mắt ở header
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function InsuranceCheck() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const hienLuong = useAtomValue(hienLuongAtom);
  const [moBoQua, setMoBoQua] = useState(false);
  const { duDuLieu, luongHuu, dsMo, dsBoQua, chuaCoNoiLamViec, isLoading } = useKiemTraBhxh();

  if (isLoading) return <LoadingScreen />;
  if (!duDuLieu) {
    return (
      <VStack className="flex-1 items-center justify-center gap-4 bg-background p-6">
        <Text className="text-center text-muted-foreground">
          Cần nơi làm việc và quá trình đóng BHXH để đối chiếu thời gian, mức đóng với lương.
        </Text>
        <Button
          className="h-11"
          onPress={() =>
            navigation.navigate(
              chuaCoNoiLamViec ? SCREENS_NAME.WORKPLACE_LIST : SCREENS_NAME.SOCIAL_INSURANCE
            )
          }
        >
          <ButtonText>
            {chuaCoNoiLamViec ? 'Đi tới Nơi làm việc' : 'Đi tới Bảo hiểm xã hội'}
          </ButtonText>
        </Button>
      </VStack>
    );
  }

  const soCanXuLy = dsMo.filter((item) => item.mucDo === EMUC_DO_VAN_DE.CAN_XU_LY).length;
  const soNenKiemTra = dsMo.filter((item) => item.mucDo === EMUC_DO_VAN_DE.NEN_KIEM_TRA).length;
  const coBatThuong = soCanXuLy + soNenKiemTra > 0;
  const mauTongQuan = soCanXuLy ? theme.ERROR : soNenKiemTra ? theme.WARNING : theme.SUCCESS;
  const hienLuongHuu = !!luongHuu && dsMo.some((item) => item.loai === ELOAI_VAN_DE_BHXH.DONG_THAP);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        {/* Tổng quan */}
        <VStack className="items-center gap-1 rounded-2xl bg-secondary p-4">
          <Ionicon
            name={coBatThuong ? 'shield-outline' : 'shield-checkmark'}
            size={36}
            color={mauTongQuan}
          />
          <Text size="lg" className="text-center font-semibold" style={{ color: mauTongQuan }}>
            {coBatThuong
              ? [
                  soCanXuLy ? `${soCanXuLy} vấn đề cần xử lý` : '',
                  soNenKiemTra ? `${soNenKiemTra} điểm nên kiểm tra` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')
              : 'Không phát hiện bất thường'}
          </Text>
          <Text size="sm" className="text-center text-muted-foreground">
            Đối chiếu nơi làm việc với quá trình đóng BHXH tới tháng trước
          </Text>
        </VStack>

        {/* Ảnh hưởng lương hưu khi đóng thấp */}
        {hienLuongHuu && (
          <VStack className="gap-1 rounded-2xl bg-primary/10 p-4">
            <Text size="sm" className="font-semibold">
              Ảnh hưởng tới lương hưu
            </Text>
            <Text size="sm" className="text-muted-foreground">
              Ước tính hiện tại{' '}
              <Text size="sm" className="font-semibold text-foreground">
                {formatLuong(luongHuu.hienTai, hienLuong)}
              </Text>
              /tháng. Nếu các khoảng đóng thấp được đóng theo lương gross:{' '}
              <Text size="sm" className="font-semibold text-primary">
                {formatLuong(luongHuu.neuDongDu, hienLuong)}
              </Text>
              /tháng (+{formatLuong(luongHuu.neuDongDu - luongHuu.hienTai, hienLuong)}).
            </Text>
          </VStack>
        )}

        {/* Vấn đề theo mức độ */}
        {Object.values(EMUC_DO_VAN_DE).map((mucDo) => {
          const ds = dsMo.filter((item) => item.mucDo === mucDo);
          if (!ds.length) return null;
          return (
            <VStack key={mucDo} space="sm">
              <Text className="font-semibold text-muted-foreground">
                {MUC_DO_VAN_DE_LABEL[mucDo]} ({ds.length})
              </Text>
              {ds.map((vanDe) => (
                <InsuranceIssueItem key={vanDe.key} vanDe={vanDe} />
              ))}
            </VStack>
          );
        })}

        {/* Đã bỏ qua (thu gọn) */}
        {dsBoQua.length > 0 && (
          <VStack space="sm">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: moBoQua }}
              onPress={() => setMoBoQua((value) => !value)}
              className="flex-row items-center gap-1 py-1 active:opacity-60"
            >
              <Text className="flex-1 font-semibold text-muted-foreground">
                Đã bỏ qua ({dsBoQua.length})
              </Text>
              <Ionicon
                name={moBoQua ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.TEXT_TERNARY}
              />
            </Pressable>
            {moBoQua &&
              dsBoQua.map((vanDe) => <InsuranceIssueItem key={vanDe.key} vanDe={vanDe} daBoQua />)}
          </VStack>
        )}

        <VStack className="gap-1.5">
          <Text size="xs" className="text-muted-foreground">
            • Lương gross ước tính ngược từ lương thực nhận đã nhập (cùng mức đóng, số người phụ
            thuộc ở máy tính lương); mức đóng dưới {TY_LE_DONG_THAP_CANH_BAO}% gross thì cảnh báo.
            Lương thực nhận có thể gồm khoản không phải đóng nên chỉ để tham khảo.
          </Text>
          <Text size="xs" className="text-muted-foreground">
            • Lương tối thiểu theo vùng của từng nơi làm việc (sửa ở form Nơi làm việc), chưa chọn
            thì theo vùng chung.
          </Text>
          <Text size="xs" className="text-muted-foreground">
            • Kết quả dựa trên dữ liệu bạn nhập. Số liệu chính thức xem trên VssID hoặc Cổng dịch vụ
            công BHXH.
          </Text>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
