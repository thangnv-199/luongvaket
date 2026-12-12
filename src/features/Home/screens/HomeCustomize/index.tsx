import { useAtom } from 'jotai';
import { ScrollView, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Button, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { cauHinhTrangChuAtom } from '../../services/Home.atom';
import { CAU_HINH_THE_TRANG_CHU, ETHE_TRANG_CHU } from '../../services/Home.enum';
import { chuanHoaCauHinhTrangChu } from '../../utils/home';

/**
 * @screen
 * @description Tuỳ chỉnh Trang chủ: bật/tắt từng thẻ (Đầu tư, Thu nhập, Sự nghiệp, Việc cần chú ý) và
 * đổi thứ tự bằng nút lên/xuống (đổi chỗ với thẻ liền kề), lưu ngay (cauHinhTrangChuAtom). Nút khôi
 * phục mặc định. Lời chào luôn ở đầu, không tuỳ chỉnh
 * @author thangnv
 * @createdAt 12/12/2026
 */
export default function HomeCustomize() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [cauHinh, setCauHinh] = useAtom(cauHinhTrangChuAtom);
  const { thuTu, an } = cauHinh;
  const laMacDinh = JSON.stringify(cauHinh) === JSON.stringify(chuanHoaCauHinhTrangChu(undefined));

  const batTat = (the: ETHE_TRANG_CHU, bat: boolean) =>
    setCauHinh({ thuTu, an: bat ? an.filter((item) => item !== the) : [...an, the] });

  const doiViTri = (viTri: number, huong: -1 | 1) => {
    const moi = [...thuTu];
    [moi[viTri], moi[viTri + huong]] = [moi[viTri + huong], moi[viTri]];
    setCauHinh({ thuTu: moi, an });
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
    >
      <Text size="sm" className="mb-3 text-muted-foreground">
        Chọn thẻ hiện ở Trang chủ và bấm mũi tên để đổi thứ tự. Thẻ chưa có dữ liệu sẽ tự ẩn.
      </Text>

      <VStack className="rounded-2xl bg-secondary px-3 py-1">
        {thuTu.map((the, viTri) => {
          const item = CAU_HINH_THE_TRANG_CHU[the];
          const bat = !an.includes(the);
          return (
            <HStack
              key={the}
              className={`items-center gap-3 py-3 ${viTri ? 'border-t border-border' : ''}`}
            >
              <VStack>
                {(
                  [
                    { huong: -1, icon: 'chevron-up', nhan: 'lên', khoa: viTri === 0 },
                    {
                      huong: 1,
                      icon: 'chevron-down',
                      nhan: 'xuống',
                      khoa: viTri === thuTu.length - 1,
                    },
                  ] as const
                ).map((nut) => (
                  <Pressable
                    key={nut.huong}
                    accessibilityRole="button"
                    accessibilityLabel={`Chuyển thẻ ${item.ten} ${nut.nhan}`}
                    disabled={nut.khoa}
                    hitSlop={{ left: 8, right: 8 }}
                    onPress={() => doiViTri(viTri, nut.huong)}
                    className="px-1 py-0.5 active:opacity-60"
                  >
                    <Ionicon
                      name={nut.icon}
                      size={18}
                      color={nut.khoa ? theme.BORDER_SECONDARY : theme.GRAY_2}
                    />
                  </Pressable>
                ))}
              </VStack>
              <Box className="h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Ionicon name={item.icon} size={22} color={theme.PRIMARY} />
              </Box>
              <VStack className={`flex-1 ${bat ? '' : 'opacity-50'}`}>
                <Text className="font-medium">{item.ten}</Text>
                <Text size="xs" className="text-muted-foreground">
                  {item.moTa}
                </Text>
              </VStack>
              <Switch
                accessibilityLabel={`Hiện thẻ ${item.ten}`}
                value={bat}
                onValueChange={(value) => batTat(the, value)}
                trackColor={{ false: theme.BORDER_SECONDARY, true: theme.PRIMARY }}
                thumbColor={theme.WHITE}
              />
            </HStack>
          );
        })}
      </VStack>

      <Button
        variant="outline"
        className="mt-5 h-11"
        isDisabled={laMacDinh}
        onPress={() => setCauHinh(chuanHoaCauHinhTrangChu(undefined))}
      >
        <ButtonText>Khôi phục mặc định</ButtonText>
      </Button>
    </ScrollView>
  );
}
