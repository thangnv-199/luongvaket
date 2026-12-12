import { useQueryClient } from '@tanstack/react-query';
import moment from 'moment';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { SearchIcon } from 'src/components/ui/icon';
import { Input, InputField, InputIcon, InputSlot } from 'src/components/ui/input';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT, SCREENS_NAME } from 'src/constants';
import useDebounce from 'src/hooks/useDebounce';
import { ETIEN_TE, layThiTruongCoinKey, SO_LE_GIA_USDT, useThiTruongCoin } from '../../services';
import { formatGia, formatPhanTramLai, mauLaiLo } from '../../utils/common';
import useCoinTheoDoi from '../../hooks/useCoinTheoDoi';
import { chuanHoaTuKhoaCoin } from '../../utils/crypto';

/**
 * @component
 * @description Bảng giá thị trường tiền số (tab Thị trường tiền số): coin theo vốn hoá giảm dần (CoinGecko,
 * mỗi trang 50 coin, nút tải thêm vì nằm trong ScrollView của màn), giá USDT + % 24h, ô tìm theo mã
 * hoặc tên coin. Chạm 1 dòng => màn chi tiết coin (CoinDetail, có nút mua / bán); nhấn giữ => bật /
 * tắt theo dõi (coin đang theo dõi có sao cạnh tên)
 */
export default function CoinMarketList() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const { dangTheoDoi, batTat } = useCoinTheoDoi();
  const queryClient = useQueryClient();
  const debounce = useDebounce(500);
  const [nhap, setNhap] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const dangTim = chuanHoaTuKhoaCoin(tuKhoa).length >= 2;
  const {
    data,
    dataUpdatedAt,
    isFetching,
    isFetchingNextPage,
    isError,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
  } = useThiTruongCoin({ params: tuKhoa });
  const dsCoin = data?.pages.flat() ?? [];
  const dangTaiLai = isFetching && !isFetchingNextPage;

  // Làm mới chỉ lấy lại trang đầu (đỡ tốn lượt gọi CoinGecko)
  const lamMoi = () => queryClient.resetQueries({ queryKey: [layThiTruongCoinKey] });

  const thongBao = dsCoin.length
    ? null
    : dangTaiLai
    ? 'Đang lấy giá…'
    : isError
    ? 'Không lấy được giá (mất mạng hoặc CoinGecko đang giới hạn lượt gọi). Thử lại sau ít phút.'
    : dangTim
    ? `Không thấy coin khớp "${chuanHoaTuKhoaCoin(tuKhoa)}"`
    : 'Chưa có giá. Bấm làm mới để lấy giá.';

  return (
    <VStack space="sm">
      <HStack className="items-center justify-between">
        <Text className="font-semibold">Giá tiền số hôm nay</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cập nhật giá tiền số"
          hitSlop={8}
          disabled={dangTaiLai}
          onPress={lamMoi}
          className="p-1 active:opacity-60"
        >
          {dangTaiLai ? (
            <ActivityIndicator size="small" color={theme.PRIMARY} />
          ) : (
            <Ionicon name="refresh" size={20} color={theme.PRIMARY} />
          )}
        </Pressable>
      </HStack>

      <Input className="h-11">
        <InputSlot className="pl-3">
          <InputIcon as={SearchIcon} />
        </InputSlot>
        <InputField
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Tìm theo mã hoặc tên, vd. BTC, PEPE"
          value={nhap}
          returnKeyType="search"
          onChangeText={(text) => {
            setNhap(text);
            debounce(() => setTuKhoa(text));
          }}
          onSubmitEditing={() => setTuKhoa(nhap)}
        />
        {!!nhap && (
          <InputSlot className="pr-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Xoá tìm kiếm"
              hitSlop={8}
              onPress={() => {
                setNhap('');
                setTuKhoa('');
              }}
            >
              <Ionicon name="close-circle" size={18} color={theme.GRAY_2} />
            </Pressable>
          </InputSlot>
        )}
      </Input>

      <VStack className="rounded-2xl bg-secondary px-4 py-2">
        <HStack className="border-b border-border py-2">
          <Text size="xs" className="flex-1 text-muted-foreground">
            Coin
          </Text>
          <Text size="xs" className="w-[30%] text-right text-muted-foreground">
            Giá (USDT)
          </Text>
          <Text size="xs" className="w-[22%] text-right text-muted-foreground">
            24h
          </Text>
        </HStack>
        {thongBao ? (
          <Text size="sm" className="py-3 text-muted-foreground">
            {thongBao}
          </Text>
        ) : (
          dsCoin.map((coin, index) => (
            <Pressable
              key={coin.ma}
              accessibilityRole="button"
              accessibilityHint="Xem chi tiết coin, nhấn giữ để theo dõi hoặc bỏ theo dõi"
              onPress={() =>
                navigation.navigate(SCREENS_NAME.COIN_DETAIL, {
                  maCoin: coin.ma,
                  ten: coin.ten,
                  tenNgan: coin.tenNgan,
                })
              }
              onLongPress={() => batTat({ ma: coin.ma, ten: coin.ten, tenNgan: coin.tenNgan })}
              className={`flex-row items-center py-2.5 active:opacity-60 ${
                index ? 'border-t border-border' : ''
              }`}
            >
              <Text size="xs" className="w-12 text-muted-foreground" numberOfLines={1}>
                {coin.hang ?? '—'}
              </Text>
              <Text size="sm" className="flex-1 pr-2" numberOfLines={1}>
                {dangTheoDoi(coin.ma) && <Ionicon name="star" size={12} color={theme.PRIMARY} />}
                {dangTheoDoi(coin.ma) ? ' ' : ''}
                {coin.tenNgan}
                {coin.ten !== coin.tenNgan && (
                  <Text size="xs" className="text-muted-foreground">
                    {' '}
                    {coin.ten}
                  </Text>
                )}
              </Text>
              <Text size="sm" className="w-[30%] text-right font-medium">
                {coin.gia === null
                  ? '—'
                  : coin.gia
                  ? formatGia(coin.gia, ETIEN_TE.USDT)
                  : // Nhỏ hơn số lẻ tối đa (SO_LE_GIA_USDT) thì làm tròn thành 0
                    `< ${formatGia(10 ** -SO_LE_GIA_USDT, ETIEN_TE.USDT)}`}
              </Text>
              <Text size="sm" className={`w-[22%] text-right ${mauLaiLo(coin.phanTram24h)}`}>
                {coin.phanTram24h === null ? '—' : formatPhanTramLai(coin.phanTram24h)}
              </Text>
            </Pressable>
          ))
        )}
        {!!dsCoin.length && hasNextPage && (
          <Pressable
            accessibilityRole="button"
            disabled={isFetchingNextPage}
            onPress={() => fetchNextPage()}
            className="flex-row items-center justify-center gap-1.5 border-t border-border py-3 active:opacity-60"
          >
            {isFetchingNextPage ? (
              <ActivityIndicator size="small" color={theme.PRIMARY} />
            ) : (
              <Text size="sm" className="font-medium text-primary">
                {isFetchNextPageError ? 'Tải lỗi, bấm để thử lại' : 'Xem thêm 50 coin'}
              </Text>
            )}
          </Pressable>
        )}
      </VStack>

      <Text size="xs" className="text-muted-foreground">
        Nguồn CoinGecko
        {dataUpdatedAt && dsCoin.length
          ? ` · cập nhật lúc ${moment(dataUpdatedAt).format(DATE_TIME_FORMAT)}`
          : ''}
        . Xếp theo vốn hoá, giá USD trung bình các sàn, tính 1 USD = 1 USDT. Nhấn giữ 1 dòng để theo
        dõi.
        {dangTim
          ? ' Tìm tối đa 20 coin khớp mã hoặc tên; nhiều coin trùng mã nên xem kỹ tên và hạng vốn hoá.'
          : ''}
      </Text>
    </VStack>
  );
}
