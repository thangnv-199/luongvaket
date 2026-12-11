import { useState } from 'react';
import { ActivityIndicator, Keyboard } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { SearchIcon } from 'src/components/ui/icon';
import { Input, InputField, InputIcon, InputSlot } from 'src/components/ui/input';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import useDebounce from 'src/hooks/useDebounce';
import { ICauHinhDauTu, useThemSanPham, useTimCoin } from '../../services';
import { chuanHoaTuKhoaCoin } from '../../utils/crypto';

/** 1 dòng gợi ý: coin đã có trong danh mục (có sẵn / tự thêm) hoặc kết quả tìm CoinGecko */
interface IGoiYCoin {
  ma: string;
  ten: string;
  tenNgan: string;
  hang?: number | null;
}

/** Số gợi ý tối đa hiện dưới ô nhập */
const SO_GOI_Y = 8;

interface ICoinAutocompleteProps {
  cauHinh: ICauHinhDauTu;
  /** Mã (id CoinGecko) coin đang chọn */
  value: string;
  onChange: (ma: string) => void;
  /** Mã coin gợi ý sẵn khi chưa gõ (coin có sẵn + coin đã có giao dịch) */
  dsMaGoiY: string[];
}

/**
 * @component
 * @description Ô chọn coin dạng autocomplete ở form giao dịch tiền số: không gõ => hiện coin đang chọn;
 * bấm vào => gợi ý coin thường dùng, gõ tên / mã => lọc coin trong danh mục + tìm thêm trên CoinGecko
 * (từ 2 ký tự, chịu được chữ bị Telex bỏ dấu). Chọn coin chưa có => lưu vào bảng san_pham_dau_tu
 */
export default function CoinAutocomplete({
  cauHinh,
  value,
  onChange,
  dsMaGoiY,
}: ICoinAutocompleteProps) {
  const theme = useAppTheme();
  const debounce = useDebounce(500);
  const [dangMo, setDangMo] = useState(false);
  const [nhap, setNhap] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const tim = chuanHoaTuKhoaCoin(tuKhoa);
  const {
    data: dsTim,
    isFetching,
    isError,
  } = useTimCoin({
    params: tuKhoa,
    options: { enabled: dangMo && tim.length >= 2 },
  });
  const { mutate: themSanPham, isPending } = useThemSanPham();

  const daChon = cauHinh.dsSanPham.find((item) => item.ma === value);
  const nhanDaChon = daChon
    ? `${daChon.tenNgan}${daChon.ten !== daChon.tenNgan ? ` · ${daChon.ten}` : ''}`
    : value;

  // Gõ: coin trong danh mục khớp tên / mã trước, rồi tới kết quả CoinGecko (bỏ trùng)
  const khop = (coin: IGoiYCoin) => {
    const tu = chuanHoaTuKhoaCoin(nhap).toLowerCase();
    return (
      !tu ||
      coin.tenNgan.toLowerCase().includes(tu) ||
      chuanHoaTuKhoaCoin(coin.ten).toLowerCase().includes(tu)
    );
  };
  const dsTrongDanhMuc: IGoiYCoin[] = nhap.trim()
    ? cauHinh.dsSanPham.filter(khop)
    : dsMaGoiY.flatMap((ma) => cauHinh.dsSanPham.filter((item) => item.ma === ma));
  const maTrongDanhMuc = new Set(dsTrongDanhMuc.map((item) => item.ma));
  const dsGoiY = [
    ...dsTrongDanhMuc,
    ...(tim.length >= 2 ? dsTim ?? [] : []).filter((item) => !maTrongDanhMuc.has(item.ma)),
  ].slice(0, nhap.trim() ? SO_GOI_Y : dsTrongDanhMuc.length);

  const dong = () => {
    setDangMo(false);
    setNhap('');
    setTuKhoa('');
    Keyboard.dismiss();
  };

  const chon = (coin: IGoiYCoin) => {
    if (cauHinh.dsSanPham.some((item) => item.ma === coin.ma)) {
      onChange(coin.ma);
      dong();
      return;
    }
    themSanPham(
      {
        loaiTaiSan: cauHinh.loaiTaiSan,
        ma: coin.ma,
        ten: coin.ten,
        tenNgan: coin.tenNgan,
        maNguon: coin.ma,
      },
      {
        onSuccess: () => {
          onChange(coin.ma);
          dong();
        },
      }
    );
  };

  const thongBao =
    dsGoiY.length || !nhap.trim()
      ? null
      : tim.length < 2
      ? 'Gõ thêm để tìm coin khác (từ 2 ký tự)'
      : isFetching
      ? 'Đang tìm…'
      : isError
      ? 'Không tìm được (mất mạng hoặc CoinGecko đang giới hạn lượt tìm). Thử lại sau ít phút.'
      : 'Không thấy coin phù hợp';

  return (
    <VStack space="xs">
      <Input className={`h-11 ${dangMo ? 'border-primary' : ''}`}>
        <InputSlot className="pl-3">
          <InputIcon as={SearchIcon} />
        </InputSlot>
        <InputField
          autoCapitalize="none"
          autoCorrect={false}
          placeholder={dangMo ? 'Gõ tên hoặc mã coin, vd. PEPE' : 'Chọn coin'}
          value={dangMo ? nhap : nhanDaChon}
          onFocus={() => setDangMo(true)}
          onBlur={() => {
            // Bấm ra ngoài: đóng gợi ý, giữ coin đang chọn
            if (!isPending) dong();
          }}
          onChangeText={(text) => {
            setNhap(text);
            debounce(() => setTuKhoa(text));
          }}
        />
        <InputSlot className="pr-3">
          {isFetching || isPending ? (
            <ActivityIndicator size="small" color={theme.PRIMARY} />
          ) : (
            <Ionicon name={dangMo ? 'chevron-up' : 'chevron-down'} size={18} color={theme.GRAY_2} />
          )}
        </InputSlot>
      </Input>

      {dangMo && (
        <VStack className="rounded-xl border border-border bg-secondary px-3">
          {!nhap.trim() && (
            <Text size="xs" className="pt-2 text-muted-foreground">
              Coin thường dùng · gõ để tìm coin khác
            </Text>
          )}
          {thongBao ? (
            <Text size="sm" className="py-3 text-muted-foreground">
              {thongBao}
            </Text>
          ) : (
            dsGoiY.map((coin, index) => {
              const dangChon = coin.ma === value;
              return (
                <Pressable
                  key={coin.ma}
                  accessibilityRole="button"
                  disabled={isPending}
                  onPress={() => chon(coin)}
                  className={`py-2.5 active:opacity-60 ${index ? 'border-t border-border' : ''}`}
                >
                  <HStack className="items-center gap-2">
                    <Text size="sm" className="flex-1" numberOfLines={1}>
                      <Text size="sm" className="font-medium">
                        {coin.tenNgan}
                      </Text>
                      {coin.ten !== coin.tenNgan && (
                        <Text size="xs" className="text-muted-foreground">
                          {' '}
                          {coin.ten}
                        </Text>
                      )}
                    </Text>
                    {dangChon ? (
                      <Ionicon name="checkmark" size={18} color={theme.PRIMARY} />
                    ) : coin.hang !== undefined ? (
                      <Text size="xs" className="text-muted-foreground">
                        {coin.hang ? `#${coin.hang}` : 'Chưa xếp hạng'}
                      </Text>
                    ) : null}
                  </HStack>
                </Pressable>
              );
            })
          )}
          {tim.length >= 2 && !!dsTim?.length && (
            <Text size="xs" className="pb-2 text-muted-foreground">
              Kiểm tra đúng tên và hạng vốn hoá: nhiều coin trùng mã.
            </Text>
          )}
        </VStack>
      )}
    </VStack>
  );
}
