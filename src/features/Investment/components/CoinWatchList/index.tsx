import moment from 'moment';
import { useState } from 'react';
import { ActivityIndicator, Image } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT, SCREENS_NAME } from 'src/constants';
import useCoinTheoDoi from '../../hooks/useCoinTheoDoi';
import {
  DS_COIN_CO_SAN,
  ETIEN_TE,
  ICoinTheoDoi,
  IGiaCoinTheoDoi,
  useDoiThuTuCoinTheoDoi,
  useGiaCoinTheoDoi,
} from '../../services';
import { formatGia, formatPhanTramLai, mauLaiLo } from '../../utils/common';
import Sparkline from '../Sparkline';

type TSapXep = 'tu_xep' | 'phan_tram_24h' | 'von_hoa';

const DS_SAP_XEP: { ma: TSapXep; nhan: string }[] = [
  { ma: 'tu_xep', nhan: 'Tự xếp' },
  { ma: 'phan_tram_24h', nhan: '% 24h' },
  { ma: 'von_hoa', nhan: 'Vốn hoá' },
];

/** Số coin gợi ý thêm nhanh khi danh sách trống */
const SO_GOI_Y = 6;

/** Sắp xếp theo tiêu chí; thiếu số liệu thì xuống cuối, giữ thứ tự tự xếp */
const sapXep = (
  ds: ICoinTheoDoi[],
  giaTheoMa: Record<string, IGiaCoinTheoDoi>,
  tieuChi: TSapXep
) => {
  if (tieuChi === 'tu_xep') return ds;
  const giaTri = (ma: string) =>
    tieuChi === 'phan_tram_24h'
      ? -(giaTheoMa[ma]?.phanTram24h ?? -Infinity)
      : giaTheoMa[ma]?.hang ?? Infinity;
  return [...ds].sort((a, b) => giaTri(a.ma) - giaTri(b.ma) || a.thuTu - b.thuTu);
};

const NutNho = ({
  icon,
  nhan,
  disabled,
  onPress,
  mau,
}: {
  icon: 'chevron-up' | 'chevron-down' | 'close';
  nhan: string;
  disabled?: boolean;
  onPress: () => void;
  mau: string;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={nhan}
    hitSlop={4}
    disabled={disabled}
    onPress={onPress}
    className={`h-8 w-8 items-center justify-center rounded-full border border-border ${
      disabled ? 'opacity-30' : 'active:opacity-60'
    }`}
  >
    <Ionicon name={icon} size={16} color={mau} />
  </Pressable>
);

/**
 * @component
 * @description Danh sách coin theo dõi (tab Thị trường tiền số › Theo dõi): giá USDT, % 24h, % 7 ngày, đồ thị
 * nhỏ 7 ngày (CoinGecko 1 lần gọi cho cả danh sách). Nút "Xếp" trên tiêu đề đổi lần lượt tự xếp / % 24h / vốn hoá
 * (không lưu). Nút Sửa: đổi thứ tự lên / xuống, bỏ theo dõi. Chạm 1 dòng => chi tiết coin. Trống =>
 * gợi ý thêm nhanh vài coin phổ biến
 */
export default function CoinWatchList() {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const { dsTheoDoi, batTat, dangLuu } = useCoinTheoDoi();
  const { mutate: doiThuTu, isPending: dangDoiThuTu } = useDoiThuTuCoinTheoDoi();
  const [tieuChi, setTieuChi] = useState<TSapXep>('tu_xep');
  const [dangSua, setDangSua] = useState(false);
  const {
    data: giaTheoMa = {},
    dataUpdatedAt,
    isFetching,
    isError,
    refetch,
  } = useGiaCoinTheoDoi({ params: dsTheoDoi.map((item) => item.ma) });

  const ds = dangSua ? dsTheoDoi : sapXep(dsTheoDoi, giaTheoMa, tieuChi);
  const viTriSapXep = DS_SAP_XEP.findIndex((item) => item.ma === tieuChi);
  const nhanSapXep = DS_SAP_XEP[viTriSapXep].nhan;
  /** Bấm nút sắp xếp => tiêu chí kế tiếp (vòng lại đầu) */
  const doiSapXep = () => setTieuChi(DS_SAP_XEP[(viTriSapXep + 1) % DS_SAP_XEP.length].ma);
  const dsGoiY = DS_COIN_CO_SAN.filter(
    (item) => !dsTheoDoi.some((coin) => coin.ma === item.ma)
  ).slice(0, SO_GOI_Y);

  if (!dsTheoDoi.length) {
    return (
      <VStack space="md" className="rounded-2xl bg-secondary p-4">
        <VStack className="gap-1">
          <Text className="font-semibold">Chưa theo dõi coin nào</Text>
          <Text size="sm" className="text-muted-foreground">
            Bấm ☆ ở màn chi tiết coin, hoặc nhấn giữ 1 dòng ở bảng Thị trường để thêm. Thêm nhanh:
          </Text>
        </VStack>
        <HStack className="flex-wrap gap-2">
          {dsGoiY.map((item) => (
            <Pressable
              key={item.ma}
              accessibilityRole="button"
              accessibilityLabel={`Theo dõi ${item.tenNgan}`}
              disabled={dangLuu}
              onPress={() => batTat({ ma: item.ma, ten: item.ten, tenNgan: item.tenNgan })}
              className="flex-row items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 active:opacity-60"
            >
              <Ionicon name="add" size={14} color={theme.PRIMARY} />
              <Text size="sm" className="font-medium">
                {item.tenNgan}
              </Text>
            </Pressable>
          ))}
        </HStack>
      </VStack>
    );
  }

  return (
    <VStack space="sm">
      <HStack className="items-center justify-between gap-2">
        <Text className="font-semibold">{dsTheoDoi.length} coin</Text>
        <HStack className="items-center gap-3">
          {!dangSua && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Sắp xếp: ${nhanSapXep}, bấm để đổi`}
              hitSlop={8}
              onPress={doiSapXep}
              className="flex-row items-center gap-1 active:opacity-60"
            >
              <Ionicon name="swap-vertical" size={16} color={theme.PRIMARY} />
              <Text size="sm" className="font-medium text-primary">
                {nhanSapXep}
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cập nhật giá coin theo dõi"
            hitSlop={8}
            disabled={isFetching}
            onPress={() => refetch()}
            className="p-1 active:opacity-60"
          >
            {isFetching ? (
              <ActivityIndicator size="small" color={theme.PRIMARY} />
            ) : (
              <Ionicon name="refresh" size={20} color={theme.PRIMARY} />
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setDangSua(!dangSua)}
            className="active:opacity-60"
          >
            <Text size="sm" className="font-medium text-primary">
              {dangSua ? 'Xong' : 'Sửa'}
            </Text>
          </Pressable>
        </HStack>
      </HStack>

      <VStack className="rounded-2xl bg-secondary px-4 py-1">
        {ds.map((coin, index) => {
          const gia = giaTheoMa[coin.ma];
          const vien = index ? 'border-t border-border' : '';
          const noiDung = (
            <>
              {gia?.logo ? (
                <Image
                  source={{ uri: gia.logo }}
                  style={{ width: 28, height: 28, borderRadius: 14 }}
                />
              ) : (
                <Ionicon name="logo-bitcoin" size={28} color={theme.GRAY_3} />
              )}
              <VStack className="flex-1">
                <Text size="sm" className="font-semibold" numberOfLines={1}>
                  {coin.tenNgan}
                </Text>
                {coin.ten !== coin.tenNgan && (
                  <Text size="xs" className="text-muted-foreground" numberOfLines={1}>
                    {coin.ten}
                  </Text>
                )}
              </VStack>
            </>
          );

          if (dangSua) {
            return (
              <HStack key={coin.ma} className={`items-center gap-3 py-2.5 ${vien}`}>
                {noiDung}
                <HStack className="gap-1.5">
                  <NutNho
                    icon="chevron-up"
                    nhan={`Đưa ${coin.tenNgan} lên`}
                    disabled={!index || dangDoiThuTu}
                    onPress={() => doiThuTu({ ma: coin.ma, huong: -1 })}
                    mau={theme.PRIMARY}
                  />
                  <NutNho
                    icon="chevron-down"
                    nhan={`Đưa ${coin.tenNgan} xuống`}
                    disabled={index === ds.length - 1 || dangDoiThuTu}
                    onPress={() => doiThuTu({ ma: coin.ma, huong: 1 })}
                    mau={theme.PRIMARY}
                  />
                  <NutNho
                    icon="close"
                    nhan={`Bỏ theo dõi ${coin.tenNgan}`}
                    disabled={dangLuu}
                    onPress={() => batTat(coin)}
                    mau={theme.ERROR}
                  />
                </HStack>
              </HStack>
            );
          }

          return (
            <Pressable
              key={coin.ma}
              accessibilityRole="button"
              accessibilityHint="Xem chi tiết coin"
              onPress={() =>
                navigation.navigate(SCREENS_NAME.COIN_DETAIL, {
                  maCoin: coin.ma,
                  ten: coin.ten,
                  tenNgan: coin.tenNgan,
                })
              }
              className={`flex-row items-center gap-3 py-2.5 active:opacity-60 ${vien}`}
            >
              {noiDung}
              <Sparkline dsGia={gia?.dsGia7d ?? []} />
              <VStack className="min-w-[84px] items-end">
                <Text size="sm" className="font-medium">
                  {gia?.gia != null ? formatGia(gia.gia, ETIEN_TE.USDT) : '—'}
                </Text>
                <Text size="xs" className={mauLaiLo(gia?.phanTram24h ?? null)}>
                  {gia?.phanTram24h != null ? formatPhanTramLai(gia.phanTram24h) : '—'} 24h
                </Text>
                {gia?.phanTram7d != null && (
                  <Text size="xs" className={mauLaiLo(gia.phanTram7d)}>
                    {formatPhanTramLai(gia.phanTram7d)} 7N
                  </Text>
                )}
              </VStack>
            </Pressable>
          );
        })}
      </VStack>

      <Text size="xs" className="text-muted-foreground">
        {isError && !Object.keys(giaTheoMa).length
          ? 'Không lấy được giá (mất mạng hoặc CoinGecko đang giới hạn lượt gọi). Thử lại sau ít phút. '
          : ''}
        Giá USDT, đồ thị 7 ngày. Nguồn CoinGecko
        {dataUpdatedAt && Object.keys(giaTheoMa).length
          ? ` · cập nhật lúc ${moment(dataUpdatedAt).format(DATE_TIME_FORMAT)}`
          : ''}
        .
      </Text>
    </VStack>
  );
}
