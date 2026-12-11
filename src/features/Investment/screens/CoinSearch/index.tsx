import { StackActions } from '@react-navigation/native';
import { useState } from 'react';
import { ActivityIndicator, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { HStack } from 'src/components/ui/hstack';
import { SearchIcon } from 'src/components/ui/icon';
import { Input, InputField, InputIcon, InputSlot } from 'src/components/ui/input';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import useDebounce from 'src/hooks/useDebounce';
import useCauHinh from '../../hooks/useCauHinh';
import { ELOAI_TAI_SAN, IKetQuaTimCoin, useThemSanPham, useTimCoin } from '../../services';
import { chuanHoaTuKhoaCoin } from '../../utils/crypto';

/**
 * @screen
 * @description Tìm coin trên CoinGecko theo tên / ký hiệu để thêm vào danh mục tiền số (bảng
 * san_pham_dau_tu). Mở từ form giao dịch (param tuForm) => thêm xong quay về form, chọn sẵn coin vừa
 * thêm; mở từ bảng giá => quay lại bảng giá
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function CoinSearch() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { params } = useAppRoute<'CoinSearch'>();
  const cauHinh = useCauHinh(ELOAI_TAI_SAN.TIEN_SO);
  const debounce = useDebounce(500);
  const [nhap, setNhap] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const { data, isFetching, isError } = useTimCoin({ params: tuKhoa });
  const { mutate: themSanPham, isPending } = useThemSanPham();
  const daCo = new Set(cauHinh.dsSanPham.map((item) => item.ma));

  const quayVe = (ma: string) => {
    if (params?.tuForm) {
      navigation.dispatch(
        StackActions.popTo(
          SCREENS_NAME.ASSET_TRANSACTION_FORM,
          { loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO, maSanPham: ma },
          { merge: true }
        )
      );
    } else {
      navigation.goBack();
    }
  };

  const chon = (coin: IKetQuaTimCoin) => {
    if (daCo.has(coin.ma)) {
      quayVe(coin.ma);
      return;
    }
    themSanPham(
      {
        loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
        ma: coin.ma,
        ten: coin.ten,
        tenNgan: coin.tenNgan,
        maNguon: coin.ma,
      },
      {
        onSuccess: () => {
          Toast.show({ type: 'success', text1: `Đã thêm ${coin.tenNgan}` });
          quayVe(coin.ma);
        },
      }
    );
  };

  const goiY =
    chuanHoaTuKhoaCoin(tuKhoa).length < 2
      ? 'Gõ tên hoặc ký hiệu coin (từ 2 ký tự), vd. PEPE, Sui, Avalanche'
      : isFetching
      ? null
      : isError
      ? 'Không tìm được (mất mạng hoặc CoinGecko đang giới hạn lượt tìm). Thử lại sau ít phút.'
      : !data?.length
      ? 'Không thấy coin phù hợp'
      : null;

  return (
    <Box className="flex-1 bg-background">
      <Box className="px-4 pt-4">
        <Input className="h-11">
          <InputSlot className="pl-3">
            <InputIcon as={SearchIcon} />
          </InputSlot>
          <InputField
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Tìm coin"
            value={nhap}
            onChangeText={(text) => {
              setNhap(text);
              debounce(() => setTuKhoa(text));
            }}
          />
          {(isFetching || isPending) && (
            <InputSlot className="pr-3">
              <ActivityIndicator size="small" color={theme.PRIMARY} />
            </InputSlot>
          )}
        </Input>
      </Box>

      <FlatList
        data={chuanHoaTuKhoaCoin(tuKhoa).length < 2 ? [] : data ?? []}
        keyExtractor={(item) => item.ma}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
        ListEmptyComponent={
          goiY ? (
            <Text size="sm" className="py-4 text-center text-muted-foreground">
              {goiY}
            </Text>
          ) : undefined
        }
        ListFooterComponent={
          data?.length ? (
            <Text size="xs" className="pt-3 text-muted-foreground">
              Dữ liệu CoinGecko. Kiểm tra đúng tên và ký hiệu trước khi chọn: nhiều coin trùng ký
              hiệu.
            </Text>
          ) : undefined
        }
        renderItem={({ item, index }) => {
          const daThem = daCo.has(item.ma);
          return (
            <Pressable
              accessibilityRole="button"
              disabled={isPending}
              onPress={() => chon(item)}
              className={`py-3 active:opacity-60 ${index ? 'border-t border-border' : ''}`}
            >
              <HStack className="items-center gap-3">
                <VStack className="flex-1">
                  <Text className="font-medium">
                    {item.tenNgan}{' '}
                    <Text size="sm" className="text-muted-foreground">
                      {item.ten}
                    </Text>
                  </Text>
                  <Text size="xs" className="text-muted-foreground">
                    {item.hang ? `Hạng vốn hoá #${item.hang}` : 'Chưa xếp hạng vốn hoá'}
                  </Text>
                </VStack>
                {daThem ? (
                  <Text size="sm" className="text-muted-foreground">
                    Đã có
                  </Text>
                ) : (
                  <Ionicon name="add-circle-outline" size={22} color={theme.PRIMARY} />
                )}
              </HStack>
            </Pressable>
          );
        }}
      />
    </Box>
  );
}
