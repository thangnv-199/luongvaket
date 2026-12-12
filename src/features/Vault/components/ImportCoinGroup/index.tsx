import { useAtomValue } from 'jotai';
import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { isoSangNgayHienThi } from 'src/features/Account/utils';
import { hienLuongAtom } from 'src/features/Salary/services';
import {
  ELOAI_GIAO_DICH,
  ETIEN_TE,
  ICauHinhDauTu,
  IGiaoDichNhap,
  LOAI_GIAO_DICH_LABEL,
} from '../../services';
import { formatGia, formatSoThapPhan, formatTien } from '../../utils/common';
import CoinAutocomplete from '../CoinAutocomplete';

/** 1 giao dịch sẽ nhập kèm trạng thái ở màn nhập file */
export interface IDongNhap extends IGiaoDichNhap {
  duocChon: boolean;
  /** Bán vượt số coin đang giữ => không nhập được */
  banVuot: boolean;
  /** Có thể trùng giao dịch đã nhập tay (mặc định bỏ chọn) */
  trungTay: boolean;
}

/** Coin CoinGecko khớp với 1 ký hiệu của sàn */
export interface ICoinKhop {
  ma: string;
  ten: string;
  tenNgan: string;
  /** Chưa có trong danh mục => thêm vào san_pham_dau_tu khi nhập */
  moi: boolean;
}

interface IImportCoinGroupProps {
  cauHinh: ICauHinhDauTu;
  kyHieu: string;
  coin: ICoinKhop | null;
  /** Đang tìm coin trên CoinGecko cho ký hiệu này */
  dangTim: boolean;
  /** Mới nhất trước */
  dsDong: IDongNhap[];
  onDoiCoin: (ma: string) => void;
  onChon: (key: string, chon: boolean) => void;
}

const DongNhap = ({
  item,
  coCoin,
  hien,
  onChon,
}: {
  item: IDongNhap;
  coCoin: boolean;
  hien: boolean;
  onChon: IImportCoinGroupProps['onChon'];
}) => {
  const theme = useAppTheme();
  const laMua = item.loaiGiaoDich === ELOAI_GIAO_DICH.MUA;
  const loi = item.duocChon && item.banVuot;
  const phu = [
    `${hien ? formatGia(item.donGia, ETIEN_TE.USDT) : '••••••'} USDT/${item.kyHieu}`,
    isoSangNgayHienThi(item.ngay),
    item.dsMaNgoai.length > 1 ? `gộp ${item.dsMaNgoai.length} lệnh` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.duocChon, disabled: !coCoin }}
      disabled={!coCoin}
      onPress={() => onChon(item.key, !item.duocChon)}
      className={`gap-1 py-2.5 active:opacity-70 ${coCoin ? '' : 'opacity-50'}`}
    >
      <HStack className="items-center gap-3">
        <Ionicon
          name={loi ? 'alert-circle' : item.duocChon ? 'checkbox' : 'square-outline'}
          size={22}
          color={loi ? theme.ERROR : item.duocChon ? theme.PRIMARY : theme.TEXT_TERNARY}
        />
        <Text
          size="xs"
          className={`w-11 rounded-full py-0.5 text-center font-semibold ${
            laMua ? 'bg-primary/10 text-primary' : 'bg-background text-muted-foreground'
          }`}
        >
          {LOAI_GIAO_DICH_LABEL[item.loaiGiaoDich]}
        </Text>
        <VStack className="flex-1 gap-0.5">
          <Text size="sm" className="font-medium" numberOfLines={1}>
            {formatSoThapPhan(item.soLuong, 8)} {item.kyHieu}
          </Text>
          <Text size="xs" className="text-muted-foreground" numberOfLines={2}>
            {phu}
          </Text>
        </VStack>
        <Text size="sm" className="font-medium">
          {formatTien(item.tongTien, hien, ETIEN_TE.USDT)}
        </Text>
      </HStack>
      {loi && (
        <Text size="xs" className="pl-9 text-destructive">
          Bán nhiều hơn số {item.kyHieu} đang giữ lúc đó nên không nhập được. Bỏ chọn, hoặc thêm
          giao dịch mua / nạp coin trước ngày này.
        </Text>
      )}
      {!loi && item.trungTay && (
        <Text size="xs" className="pl-9 text-point-orange">
          Có thể trùng giao dịch đã nhập tay cùng ngày, mặc định bỏ chọn.
        </Text>
      )}
    </Pressable>
  );
};

/**
 * @component
 * @description Nhóm giao dịch của 1 coin ở màn nhập file sàn: ký hiệu của sàn => coin CoinGecko khớp
 * tự động (đổi được qua ô chọn coin; không tìm thấy thì bắt buộc chọn), danh sách giao dịch có ô
 * chọn, cảnh báo bán vượt / nghi trùng giao dịch nhập tay
 */
export default function ImportCoinGroup({
  cauHinh,
  kyHieu,
  coin,
  dangTim,
  dsDong,
  onDoiCoin,
  onChon,
}: IImportCoinGroupProps) {
  const theme = useAppTheme();
  const hien = useAtomValue(hienLuongAtom);
  const [doiCoin, setDoiCoin] = useState(false);
  const soChon = dsDong.filter((item) => item.duocChon && !item.banVuot).length;
  const hienChonCoin = !coin || doiCoin;

  return (
    <VStack className="gap-2 rounded-2xl bg-secondary px-4 pt-3">
      <HStack className="items-center gap-3">
        <VStack className="flex-1 gap-0.5">
          <Text className="font-semibold">
            {kyHieu}
            {coin && coin.tenNgan !== kyHieu ? ` → ${coin.tenNgan}` : ''}
          </Text>
          {dangTim && !coin ? (
            <HStack className="items-center gap-1.5">
              <ActivityIndicator size="small" color={theme.PRIMARY} />
              <Text size="xs" className="text-muted-foreground">
                Đang tìm coin trên CoinGecko…
              </Text>
            </HStack>
          ) : (
            <Text size="xs" className={coin ? 'text-muted-foreground' : 'text-point-orange'}>
              {coin
                ? `${coin.ten}${coin.moi ? ' · coin mới, sẽ thêm vào danh mục' : ''}`
                : 'Không tự tìm được coin, hãy chọn coin bên dưới'}
            </Text>
          )}
        </VStack>
        <Text size="xs" className="text-muted-foreground">
          {soChon}/{dsDong.length}
        </Text>
        {!!coin && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Đổi coin cho ${kyHieu}`}
            hitSlop={8}
            onPress={() => setDoiCoin((giaTri) => !giaTri)}
            className="active:opacity-70"
          >
            <Text size="sm" className="font-medium text-primary">
              {doiCoin ? 'Xong' : 'Đổi'}
            </Text>
          </Pressable>
        )}
      </HStack>

      {hienChonCoin && !(dangTim && !coin) && (
        <CoinAutocomplete
          cauHinh={cauHinh}
          value={coin?.ma ?? ''}
          dsMaGoiY={[]}
          onChange={(ma) => {
            onDoiCoin(ma);
            setDoiCoin(false);
          }}
        />
      )}

      <VStack className="pb-1">
        {dsDong.map((item, index) => (
          <VStack key={item.key} className={index ? 'border-t border-border' : ''}>
            <DongNhap item={item} coCoin={!!coin} hien={hien} onChon={onChon} />
          </VStack>
        ))}
      </VStack>
    </VStack>
  );
}
