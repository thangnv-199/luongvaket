import { useAtomValue } from 'jotai';
import moment from 'moment';
import { ReactNode, useCallback, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking } from 'react-native';
import { RefreshControl, ScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicon, IoniconProps } from 'src/components/Icons';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation, useAppRoute } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { DATE_FORMAT, SCREENS_NAME } from 'src/constants';
import ToggleSalaryButton from 'src/features/Salary/components/ToggleSalaryButton';
import { hienLuongAtom } from 'src/features/Salary/services';
import useRefreshControl from 'src/hooks/useRefreshControl';
import PriceLineChart, { useChamBieuDo } from '../../components/PriceLineChart';
import TransactionItem from '../../components/TransactionItem';
import WatchStarButton from '../../components/WatchStarButton';
import useDanhMuc from '../../hooks/useDanhMuc';
import {
  DS_KHUNG_BIEU_DO,
  EKHUNG_BIEU_DO,
  ELOAI_GIAO_DICH,
  ELOAI_TAI_SAN,
  ETIEN_TE,
  useBieuDoGia,
  useNenGia,
  useChiTietCoin,
  useThemSanPham,
} from '../../services';
import {
  dinhGiaNamGiu,
  formatDonGia,
  formatGia,
  formatLaiLo,
  formatPhanTramLai,
  formatSoLuong,
  formatSoThapPhan,
  formatTien,
  mauLaiLo,
} from '../../utils/common';
import { formatSoRutGon } from '../../utils/crypto';

/** Số giao dịch gần nhất hiện ở phần của bạn */
const SO_GIAO_DICH_GAN_DAY = 3;

const usdt = (gia: number | null) => (gia === null ? '—' : `${formatGia(gia, ETIEN_TE.USDT)} USDT`);
const rutGon = (so: number | null, donVi = ' USDT') =>
  so === null ? '—' : `${formatSoRutGon(so)}${donVi}`;
const ngay = (iso: string | null) => (iso ? moment(iso).format(DATE_FORMAT) : '');
/** Giá VND: coin giá rất nhỏ (dưới 1.000đ) giữ số lẻ để không thành 0đ */
const giaVndText = (gia: number) =>
  gia >= 1000 ? `${formatGia(gia)}đ` : `${formatSoThapPhan(gia, gia >= 1 ? 2 : 4)}đ`;

const TieuDe = ({ children }: { children: ReactNode }) => (
  <Text className="font-semibold text-muted-foreground">{children}</Text>
);

const Dong = ({ nhan, giaTri, phu }: { nhan: string; giaTri: ReactNode; phu?: ReactNode }) => (
  <HStack className="items-start gap-3 py-1.5">
    <Text size="sm" className="flex-1 text-muted-foreground">
      {nhan}
    </Text>
    <VStack className="max-w-[60%] items-end">
      {typeof giaTri === 'string' ? (
        <Text size="sm" className="text-right font-medium">
          {giaTri}
        </Text>
      ) : (
        giaTri
      )}
      {!!phu && (
        <Text size="xs" className="text-right text-muted-foreground">
          {phu}
        </Text>
      )}
    </VStack>
  </HStack>
);

const LienKet = ({
  icon,
  nhan,
  url,
}: {
  icon: IoniconProps['name'];
  nhan: string;
  url: string;
}) => {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => Linking.openURL(url).catch(() => undefined)}
      className="flex-row items-center gap-3 py-2.5 active:opacity-60"
    >
      <Ionicon name={icon} size={18} color={theme.PRIMARY} />
      <VStack className="flex-1">
        <Text size="sm" className="font-medium">
          {nhan}
        </Text>
        <Text size="xs" className="text-muted-foreground" numberOfLines={1}>
          {url.replace(/^https?:\/\//i, '').replace(/\/$/, '')}
        </Text>
      </VStack>
      <Ionicon name="open-outline" size={16} color={theme.TEXT_TERNARY} />
    </Pressable>
  );
};

/**
 * @screen
 * @description Chi tiết 1 coin (mở từ bảng giá tiền số hoặc danh sách coin đang giữ): giá USDT +
 * quy ra đồng, biểu đồ giá theo khung (24h / 7 ngày / 30 ngày / 1 năm), phần của bạn (đang giữ, vốn,
 * lãi/lỗ theo giá hiện tại, giao dịch gần đây, nút mua / bán), thống kê thị trường, giới thiệu +
 * liên kết. Nút sao trên header: theo dõi / bỏ theo dõi coin. Dữ liệu thị trường từ CoinGecko, chỉ xem không lưu SQLite; phần của bạn từ SQLite
 * @author thangnv
 * @createdAt 12/12/2026
 */
export default function CoinDetail() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useAppNavigation();
  const { params } = useAppRoute<'CoinDetail'>();
  const { maCoin } = params;
  const hien = useAtomValue(hienLuongAtom);
  const [khung, setKhung] = useState(EKHUNG_BIEU_DO.TUAN);
  const [moRongMoTa, setMoRongMoTa] = useState(false);

  const chiTiet = useChiTietCoin({ params: maCoin });
  const bieuDo = useBieuDoGia({ params: { ma: maCoin, khung } });
  // Nến cho popup khi chạm biểu đồ, lỗi thì popup chỉ thiếu mở / đóng / cao / thấp
  const nenGia = useNenGia({ params: { ma: maCoin, khung } });
  const chamBieuDo = useChamBieuDo();
  // Không gọi lại nguồn giá cả danh mục: giá hiện tại lấy từ chi tiết coin
  const { cauHinh, dsNamGiu, dsGiaoDich, giaTheoMa } = useDanhMuc(ELOAI_TAI_SAN.TIEN_SO, false);
  const { mutate: themSanPham, isPending: dangThemCoin } = useThemSanPham();
  const coin = chiTiet.data;

  const { refetch: taiLaiChiTiet } = chiTiet;
  const { refetch: taiLaiBieuDo } = bieuDo;
  const { refetch: taiLaiNen } = nenGia;
  const lamMoi = useCallback(
    () => Promise.all([taiLaiChiTiet(), taiLaiBieuDo(), taiLaiNen()]),
    [taiLaiChiTiet, taiLaiBieuDo, taiLaiNen]
  );
  const { refreshing, handleRefresh } = useRefreshControl(lamMoi);

  // Mở từ nơi không có ký hiệu => đặt tiêu đề khi tải xong
  // Tên cho nút theo dõi: ưu tiên dữ liệu CoinGecko, chưa tải xong thì theo param
  const tenCoin = coin?.ten ?? params.ten ?? params.tenNgan ?? maCoin;
  const kyHieuCoin = coin?.tenNgan ?? params.tenNgan ?? maCoin;
  useLayoutEffect(() => {
    navigation.setOptions({
      ...(!params.tenNgan && coin ? { headerTitle: coin.tenNgan } : {}),
      headerRight: () => (
        <HStack className="items-center">
          <WatchStarButton coin={{ ma: maCoin, ten: tenCoin, tenNgan: kyHieuCoin }} />
          <ToggleSalaryButton />
        </HStack>
      ),
    });
  }, [navigation, params.tenNgan, coin, maCoin, tenCoin, kyHieuCoin]);

  const namGiu = dsNamGiu.find((item) => item.maSanPham === maCoin);
  const giaHienTai = coin?.gia ?? giaTheoMa[maCoin]?.giaMuaVao ?? null;
  const dinhGia = namGiu ? dinhGiaNamGiu(namGiu, giaHienTai) : null;
  const dsGiaoDichCoin = dsGiaoDich.filter((item) => item.maSanPham === maCoin);
  const coTrongDanhMuc = cauHinh.dsSanPham.some((item) => item.ma === maCoin);
  const tenNgan = coin?.tenNgan ?? params.tenNgan ?? maCoin;

  /** Mở form giao dịch chọn sẵn coin. Coin chưa có trong danh mục => lưu vào san_pham_dau_tu trước */
  const themGiaoDich = (loaiGiaoDich: ELOAI_GIAO_DICH) => {
    const moForm = () =>
      navigation.navigate(SCREENS_NAME.ASSET_TRANSACTION_FORM, {
        loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
        maSanPham: maCoin,
        loaiGiaoDich,
      });
    if (coTrongDanhMuc) return moForm();
    if (!coin) return;
    themSanPham(
      {
        loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
        ma: coin.ma,
        ten: coin.ten,
        tenNgan: coin.tenNgan,
        maNguon: coin.ma,
      },
      { onSuccess: moForm }
    );
  };

  const phanTram24h = coin?.phanTram.ngay ?? null;

  return (
    // ScrollView / RefreshControl của gesture-handler: chờ cử chỉ trên biểu đồ kết thúc mới cuộn /
    // kéo-để-tải-lại (className không áp cho component này nên dùng style)
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.BACKGROUND_PRIMARY }}
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
      requireToFail={chamBieuDo.gesture}
      refreshControl={
        <RefreshControl
          requireToFail={chamBieuDo.gesture}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[theme.PRIMARY]}
          tintColor={theme.PRIMARY}
        />
      }
    >
      <VStack space="lg">
        {/* Đầu màn: logo, tên, giá */}
        <HStack className="items-center gap-3">
          {coin?.logo ? (
            <Image
              source={{ uri: coin.logo }}
              style={{ width: 44, height: 44, borderRadius: 22 }}
            />
          ) : (
            <Ionicon name="logo-bitcoin" size={44} color={theme.GRAY_3} />
          )}
          <VStack className="flex-1">
            <Text className="font-semibold" numberOfLines={1}>
              {coin?.ten ?? tenNgan}
            </Text>
            <Text size="sm" className="text-muted-foreground">
              {tenNgan}
              {coin?.hang ? ` · Hạng #${coin.hang} vốn hoá` : ''}
            </Text>
          </VStack>
        </HStack>

        {chiTiet.isLoading ? (
          <HStack className="items-center gap-2 py-2">
            <ActivityIndicator size="small" color={theme.PRIMARY} />
            <Text size="sm" className="text-muted-foreground">
              Đang lấy thông tin…
            </Text>
          </HStack>
        ) : chiTiet.isError && !coin ? (
          <VStack space="sm" className="rounded-2xl bg-secondary p-4">
            <Text size="sm" className="text-muted-foreground">
              Không lấy được thông tin coin (mất mạng hoặc CoinGecko đang giới hạn lượt gọi). Thử
              lại sau ít phút.
            </Text>
            <Button variant="outline" className="h-10 self-start" onPress={() => lamMoi()}>
              <ButtonText>Thử lại</ButtonText>
            </Button>
          </VStack>
        ) : (
          coin && (
            <VStack className="gap-0.5">
              <HStack className="items-baseline gap-2">
                <Text size="2xl" className="font-semibold">
                  {usdt(coin.gia)}
                </Text>
                {phanTram24h !== null && (
                  <Text size="sm" className={`font-medium ${mauLaiLo(phanTram24h)}`}>
                    {formatPhanTramLai(phanTram24h)} 24h
                  </Text>
                )}
              </HStack>
              {coin.giaVnd !== null && (
                <Text size="sm" className="text-muted-foreground">
                  ≈ {giaVndText(coin.giaVnd)}
                </Text>
              )}
            </VStack>
          )
        )}

        {/* Biểu đồ giá */}
        <VStack space="sm" className="rounded-2xl bg-secondary p-4">
          <HStack className="gap-1 rounded-xl bg-background p-1">
            {DS_KHUNG_BIEU_DO.map((item) => {
              const chon = item.ma === khung;
              return (
                <Pressable
                  key={item.ma}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: chon }}
                  onPress={() => setKhung(item.ma)}
                  className={`flex-1 items-center rounded-lg py-1.5 ${chon ? 'bg-primary/10' : ''}`}
                >
                  <Text
                    size="xs"
                    className={chon ? 'font-semibold text-primary' : 'text-muted-foreground'}
                  >
                    {item.nhan}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>
          {bieuDo.isLoading ? (
            <HStack className="h-[200px] items-center justify-center">
              <ActivityIndicator size="small" color={theme.PRIMARY} />
            </HStack>
          ) : bieuDo.isError && !bieuDo.data ? (
            <Text size="sm" className="py-10 text-center text-muted-foreground">
              Không lấy được biểu đồ. Kéo xuống để thử lại.
            </Text>
          ) : (
            <PriceLineChart
              dsDiem={bieuDo.data ?? []}
              dsNen={nenGia.data}
              khung={khung}
              cham={chamBieuDo}
            />
          )}
        </VStack>

        {/* Phần của bạn */}
        <VStack space="sm">
          <TieuDe>Phần của bạn</TieuDe>
          <VStack className="rounded-2xl bg-secondary px-4 py-3">
            {namGiu && namGiu.soLuong > 0 ? (
              <>
                <Dong nhan="Đang giữ" giaTri={formatSoLuong(namGiu.soLuong, cauHinh, maCoin)} />
                <Dong
                  nhan="Vốn bình quân"
                  giaTri={formatDonGia(namGiu.giaVonBinhQuan, cauHinh, maCoin, hien)}
                />
                <Dong nhan="Tổng vốn" giaTri={formatTien(namGiu.tongVon, hien, ETIEN_TE.USDT)} />
                <Divider className="my-1 opacity-50" />
                <Dong
                  nhan="Giá trị hiện tại"
                  giaTri={
                    dinhGia?.giaTri == null
                      ? 'Chưa có giá'
                      : formatTien(dinhGia.giaTri, hien, ETIEN_TE.USDT)
                  }
                />
                {dinhGia?.laiTamTinh != null && (
                  <Dong
                    nhan="Lãi/lỗ tạm tính"
                    giaTri={
                      <Text
                        size="sm"
                        className={`text-right font-semibold ${mauLaiLo(dinhGia.laiTamTinh)}`}
                      >
                        {formatLaiLo(dinhGia.laiTamTinh, hien, ETIEN_TE.USDT)} (
                        {formatPhanTramLai(dinhGia.phanTram ?? 0)})
                      </Text>
                    }
                  />
                )}
              </>
            ) : (
              <Text size="sm" className="py-1.5 text-muted-foreground">
                {namGiu
                  ? `Bạn đã bán hết ${tenNgan}.`
                  : `Bạn chưa có giao dịch ${tenNgan}. Bấm Mua để ghi lần mua đầu tiên.`}
              </Text>
            )}
            {!!namGiu && Math.round(namGiu.laiDaChot * 100) !== 0 && (
              <Dong
                nhan="Lãi/lỗ đã chốt (các lần bán)"
                giaTri={
                  <Text
                    size="sm"
                    className={`text-right font-medium ${mauLaiLo(namGiu.laiDaChot)}`}
                  >
                    {formatLaiLo(namGiu.laiDaChot, hien, ETIEN_TE.USDT)}
                  </Text>
                }
              />
            )}
            <HStack className="gap-2 pt-2">
              <Button
                className="h-10 flex-1"
                isDisabled={dangThemCoin || (!coTrongDanhMuc && !coin)}
                onPress={() => themGiaoDich(ELOAI_GIAO_DICH.MUA)}
              >
                {dangThemCoin && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
                <ButtonText>Mua</ButtonText>
              </Button>
              {!!namGiu && namGiu.soLuong > 0 && (
                <Button
                  variant="outline"
                  className="h-10 flex-1"
                  onPress={() => themGiaoDich(ELOAI_GIAO_DICH.BAN)}
                >
                  <ButtonText>Bán</ButtonText>
                </Button>
              )}
            </HStack>
          </VStack>

          {!!dsGiaoDichCoin.length && (
            <VStack space="sm">
              {dsGiaoDichCoin.slice(0, SO_GIAO_DICH_GAN_DAY).map((item) => (
                <TransactionItem
                  key={item.id}
                  cauHinh={cauHinh}
                  item={item}
                  onPress={() =>
                    navigation.navigate(SCREENS_NAME.ASSET_TRANSACTION_FORM, {
                      loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
                      giaoDichId: item.id,
                    })
                  }
                />
              ))}
              {dsGiaoDichCoin.length > SO_GIAO_DICH_GAN_DAY && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    navigation.navigate(SCREENS_NAME.ASSET_PORTFOLIO, {
                      loaiTaiSan: ELOAI_TAI_SAN.TIEN_SO,
                    })
                  }
                  className="items-center py-1 active:opacity-60"
                >
                  <Text size="sm" className="font-medium text-primary">
                    Xem tất cả {dsGiaoDichCoin.length} giao dịch ở danh mục tiền số
                  </Text>
                </Pressable>
              )}
            </VStack>
          )}
        </VStack>

        {coin && (
          <>
            {/* Thống kê thị trường */}
            <VStack space="sm">
              <TieuDe>Thị trường</TieuDe>
              <VStack className="rounded-2xl bg-secondary px-4 py-2">
                <Dong nhan="Vốn hoá" giaTri={rutGon(coin.vonHoa)} />
                {coin.vonHoaPhaLoangHoanToan !== null &&
                  coin.vonHoaPhaLoangHoanToan !== coin.vonHoa && (
                    <Dong
                      nhan="Vốn hoá khi phát hành hết"
                      giaTri={rutGon(coin.vonHoaPhaLoangHoanToan)}
                    />
                  )}
                <Dong nhan="Khối lượng giao dịch 24h" giaTri={rutGon(coin.khoiLuong24h)} />
                <Dong
                  nhan="Thấp / cao 24h"
                  giaTri={`${usdt(coin.thap24h)}`}
                  phu={`đến ${usdt(coin.cao24h)}`}
                />
                <Divider className="my-1 opacity-50" />
                {[
                  { nhan: 'Đỉnh mọi thời đại', moc: coin.dinh },
                  { nhan: 'Đáy mọi thời đại', moc: coin.day },
                ].map(({ nhan, moc }) => (
                  <Dong
                    key={nhan}
                    nhan={nhan}
                    giaTri={usdt(moc?.gia ?? null)}
                    phu={
                      moc
                        ? [
                            ngay(moc.ngay),
                            moc.phanTramSoVoiHienTai !== null
                              ? `hiện tại ${formatPhanTramLai(
                                  Math.round(moc.phanTramSoVoiHienTai * 10) / 10
                                )}`
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')
                        : undefined
                    }
                  />
                ))}
                <Divider className="my-1 opacity-50" />
                <Dong nhan="Cung lưu hành" giaTri={rutGon(coin.cungLuuHanh, ` ${tenNgan}`)} />
                <Dong nhan="Tổng cung" giaTri={rutGon(coin.tongCung, ` ${tenNgan}`)} />
                <Dong
                  nhan="Cung tối đa"
                  giaTri={
                    coin.cungToiDa === null
                      ? 'Không giới hạn'
                      : rutGon(coin.cungToiDa, ` ${tenNgan}`)
                  }
                />
                {!!coin.ngayRaMat && <Dong nhan="Ngày ra mắt" giaTri={ngay(coin.ngayRaMat)} />}
              </VStack>
            </VStack>

            {/* Giới thiệu + liên kết */}
            {(!!coin.moTa ||
              !!coin.dsDanhMuc.length ||
              !!coin.website ||
              !!coin.whitepaper ||
              !!coin.explorer) && (
              <VStack space="sm">
                <TieuDe>Giới thiệu</TieuDe>
                <VStack space="sm" className="rounded-2xl bg-secondary px-4 py-3">
                  {!!coin.dsDanhMuc.length && (
                    <HStack className="flex-wrap gap-1.5">
                      {coin.dsDanhMuc.slice(0, 6).map((item) => (
                        <Text
                          key={item}
                          size="xs"
                          className="rounded-full bg-background px-2.5 py-1 text-muted-foreground"
                        >
                          {item}
                        </Text>
                      ))}
                    </HStack>
                  )}
                  {!!coin.moTa && (
                    <VStack className="gap-1">
                      {!coin.moTaTiengViet && (
                        <Text size="xs" className="text-muted-foreground">
                          Mô tả từ CoinGecko (tiếng Anh)
                        </Text>
                      )}
                      <Text size="sm" numberOfLines={moRongMoTa ? undefined : 6}>
                        {coin.moTa}
                      </Text>
                      {coin.moTa.length > 300 && (
                        <Pressable
                          accessibilityRole="button"
                          hitSlop={8}
                          onPress={() => setMoRongMoTa(!moRongMoTa)}
                          className="self-start active:opacity-60"
                        >
                          <Text size="sm" className="font-medium text-primary">
                            {moRongMoTa ? 'Thu gọn' : 'Xem thêm'}
                          </Text>
                        </Pressable>
                      )}
                    </VStack>
                  )}
                  {(!!coin.website || !!coin.whitepaper || !!coin.explorer) && (
                    <VStack>
                      {!!coin.website && (
                        <LienKet icon="globe-outline" nhan="Trang chủ" url={coin.website} />
                      )}
                      {!!coin.whitepaper && (
                        <LienKet
                          icon="document-text-outline"
                          nhan="Whitepaper"
                          url={coin.whitepaper}
                        />
                      )}
                      {!!coin.explorer && (
                        <LienKet icon="search-outline" nhan="Explorer" url={coin.explorer} />
                      )}
                    </VStack>
                  )}
                </VStack>
              </VStack>
            )}
          </>
        )}

        <Text size="xs" className="text-muted-foreground">
          Nguồn CoinGecko
          {coin?.capNhatLuc
            ? ` · cập nhật lúc ${moment(coin.capNhatLuc).format('HH:mm DD/MM')}`
            : ''}
          . Giá USD trung bình các sàn, tính 1 USD = 1 USDT; giá đồng chỉ để tham khảo. Lãi/lỗ của
          bạn tính theo giá hiện tại, chưa trừ phí khi bán.
        </Text>
      </VStack>
    </ScrollView>
  );
}
