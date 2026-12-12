import moment from 'moment';
import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { DATE_TIME_FORMAT } from 'src/constants';
import { isoSangNgayHienThi } from 'src/features/Account/utils';
import { xacNhan } from 'src/features/Account/utils/dialog';
import ImportCoinGroup, { ICoinKhop, IDongNhap } from '../../components/ImportCoinGroup';
import useCauHinh from '../../hooks/useCauHinh';
import {
  chonFileSan,
  ELOAI_TAI_SAN,
  CAU_HINH_NGUON_NHAP,
  DS_NGUON_NHAP,
  ELY_DO_BO_QUA,
  ENGUON_NHAP,
  IKetQuaDocFileSan,
  ISanPhamThem,
  LY_DO_BO_QUA_LABEL,
  useGetDanhSachGiaoDich,
  useGetLanNhapGanNhat,
  useGetLenhDaNhap,
  useHoanTacLanNhap,
  useNhapGiaoDich,
  useTimCoinTheoKyHieu,
} from '../../services';
import {
  coTheTrungTay,
  dsBanVuot,
  gopLenh,
  khopCoinCoSan,
  LoiNhapFile,
} from '../../utils/importSan';

type TFileDaDoc = IKetQuaDocFileSan & { tenFile: string };
type TDong = IDongNhap & { coin: ICoinKhop | null };

const LOAI = ELOAI_TAI_SAN.TIEN_SO;

/** Tên nguồn (nguồn cũ không còn trong cấu hình => hiện mã) */
const tenNguon = (nguon: string) => CAU_HINH_NGUON_NHAP[nguon as ENGUON_NHAP]?.ten ?? nguon;

const Checkbox = ({
  chon,
  tieuDe,
  moTa,
  onPress,
}: {
  chon: boolean;
  tieuDe: string;
  moTa: string;
  onPress: () => void;
}) => {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: chon }}
      onPress={onPress}
      className="flex-row items-center gap-3 active:opacity-70"
    >
      <Ionicon
        name={chon ? 'checkbox' : 'square-outline'}
        size={22}
        color={chon ? theme.PRIMARY : theme.TEXT_TERNARY}
      />
      <VStack className="flex-1">
        <Text className="font-medium">{tieuDe}</Text>
        <Text size="xs" className="text-muted-foreground">
          {moTa}
        </Text>
      </VStack>
    </Pressable>
  );
};

/**
 * @screen
 * @description Nhập giao dịch tiền số từ file CSV của sàn: chọn nguồn (DS_NGUON_NHAP, hiện chỉ Binance)
 * + hướng dẫn lấy file của nguồn đó + hoàn tác lần nhập gần nhất => chọn file => xem trước: bỏ lệnh đã nhập trước đây, gộp lệnh
 * cùng coin / chiều / ngày (tuỳ chọn), khớp ký hiệu với coin CoinGecko (đổi được), chọn từng giao
 * dịch, cảnh báo bán vượt / nghi trùng giao dịch nhập tay => ghi 1 lần (transaction SQLite)
 * @author thangnv
 * @createdAt 11/12/2026
 */
export default function ImportTransactions() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useAppNavigation();
  const cauHinh = useCauHinh(LOAI);
  const [nguon, setNguon] = useState<ENGUON_NHAP>(DS_NGUON_NHAP[0]);
  const cauHinhNguon = CAU_HINH_NGUON_NHAP[nguon];
  const [file, setFile] = useState<TFileDaDoc | null>(null);
  const [dangChonFile, setDangChonFile] = useState(false);
  const [gop, setGop] = useState(true);
  // Ký hiệu chưa có trong danh mục lúc chọn file => tìm trên CoinGecko (giữ cố định khi danh mục đổi)
  const [kyHieuCanTim, setKyHieuCanTim] = useState<string[]>([]);
  // Coin người dùng tự chọn cho ký hiệu, ghi đè khớp tự động
  const [coinDaChon, setCoinDaChon] = useState<Record<string, string>>({});
  // Chọn / bỏ từng giao dịch, ghi đè mặc định (mặc định chọn, trừ nghi trùng)
  const [chon, setChon] = useState<Record<string, boolean>>({});

  const { data: dsHienCo = [] } = useGetDanhSachGiaoDich({ params: LOAI });
  const { data: dsDaNhap = [] } = useGetLenhDaNhap({ params: nguon });
  const { data: lanNhap } = useGetLanNhapGanNhat();
  const { data: ketQuaTim, isFetching: dangTim } = useTimCoinTheoKyHieu({ params: kyHieuCanTim });
  const { mutate: nhap, isPending: dangNhap } = useNhapGiaoDich();
  const { mutate: hoanTac, isPending: dangHoanTac } = useHoanTacLanNhap();

  const maDaNhap = useMemo(() => new Set(dsDaNhap.map((item) => item.maNgoai)), [dsDaNhap]);
  // Giao dịch nhập tay (bỏ giao dịch đã nhập từ file) để dò trùng
  const dsNhapTay = useMemo(() => {
    const idDaNhap = new Set(dsDaNhap.map((item) => item.giaoDichId));
    return dsHienCo.filter((item) => !idDaNhap.has(item.id));
  }, [dsDaNhap, dsHienCo]);
  const dsLenhMoi = useMemo(
    () => file?.dsLenh.filter((item) => !maDaNhap.has(item.maNgoai)) ?? [],
    [file, maDaNhap]
  );
  const dsGiaoDich = useMemo(() => gopLenh(dsLenhMoi, gop), [dsLenhMoi, gop]);

  const coinCua = (kyHieu: string): ICoinKhop | null => {
    const daCo = (ma: string) => cauHinh.dsSanPham.find((item) => item.ma === ma);
    const tuChon = coinDaChon[kyHieu] && daCo(coinDaChon[kyHieu]);
    const sanPham = tuChon || khopCoinCoSan(kyHieu, cauHinh.dsSanPham);
    if (sanPham) return { ...sanPham, moi: false };
    const tim = ketQuaTim?.[kyHieu];
    return tim ? { ma: tim.ma, ten: tim.ten, tenNgan: tim.tenNgan, moi: !daCo(tim.ma) } : null;
  };

  // Trạng thái từng giao dịch: chọn (mặc định trừ nghi trùng), bán vượt (tính trên các dòng chọn)
  const dsDong = useMemo((): TDong[] => {
    const coBan = dsGiaoDich.map((gd) => {
      const coin = coinCua(gd.kyHieu);
      const trungTay = !!coin && coTheTrungTay({ ...gd, maSanPham: coin.ma }, dsNhapTay);
      return { ...gd, coin, trungTay, duocChon: !!coin && (chon[gd.key] ?? !trungTay) };
    });
    const vuot = dsBanVuot(
      dsHienCo,
      coBan.flatMap((gd) => (gd.duocChon && gd.coin ? [{ ...gd, maSanPham: gd.coin.ma }] : []))
    );
    return coBan.map((gd) => ({ ...gd, banVuot: vuot.has(gd.key) }));
  }, [dsGiaoDich, chon, coinDaChon, ketQuaTim, cauHinh, dsNhapTay, dsHienCo]);

  const dsSeNhap = dsDong.filter((gd) => gd.duocChon && !gd.banVuot && gd.coin);
  const dsNhom = useMemo(() => {
    const theoKyHieu = new Map<string, TDong[]>();
    // Mới nhất trước trong nhóm
    [...dsDong].reverse().forEach((gd) => {
      theoKyHieu.set(gd.kyHieu, [...(theoKyHieu.get(gd.kyHieu) ?? []), gd]);
    });
    return [...theoKyHieu.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [dsDong]);

  const boQuaTheoLyDo = useMemo(() => {
    const ketQua = new Map<ELY_DO_BO_QUA, { so: number; dsCap: Set<string> }>();
    file?.dsBoQua.forEach((item) => {
      const nhom = ketQua.get(item.lyDo) ?? { so: 0, dsCap: new Set<string>() };
      nhom.so += 1;
      if (item.cap) nhom.dsCap.add(item.cap);
      ketQua.set(item.lyDo, nhom);
    });
    return [...ketQua.entries()];
  }, [file]);

  const dsNgay = file?.dsLenh.map((item) => item.ngay).sort() ?? [];
  const soDaNhap = (file?.dsLenh.length ?? 0) - dsLenhMoi.length;

  const onChonFile = async () => {
    setDangChonFile(true);
    try {
      const daDoc = await chonFileSan(nguon);
      if (!daDoc) return;
      setFile(daDoc);
      setChon({});
      setCoinDaChon({});
      setKyHieuCanTim(
        [...new Set(daDoc.dsLenh.map((item) => item.kyHieu))].filter(
          (kyHieu) => !khopCoinCoSan(kyHieu, cauHinh.dsSanPham)
        )
      );
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Không đọc được file',
        text2: error instanceof LoiNhapFile ? error.message : String(error),
      });
    } finally {
      setDangChonFile(false);
    }
  };

  const onNhap = () => {
    if (!file || !dsSeNhap.length) return;
    const dsCoinMoi = new Map<string, ISanPhamThem>();
    dsSeNhap.forEach(({ coin }) => {
      if (coin?.moi) {
        dsCoinMoi.set(coin.ma, {
          loaiTaiSan: LOAI,
          ma: coin.ma,
          ten: coin.ten,
          tenNgan: coin.tenNgan,
          maNguon: coin.ma,
        });
      }
    });
    nhap(
      {
        nguon: file.nguon,
        tenFile: file.tenFile,
        dsCoinMoi: [...dsCoinMoi.values()],
        // dsDong theo thứ tự cũ trước => id tăng dần đúng thứ tự khớp trong ngày
        dsGiaoDich: dsSeNhap.map((gd) => ({
          loaiTaiSan: LOAI,
          maSanPham: gd.coin!.ma,
          loaiGiaoDich: gd.loaiGiaoDich,
          soLuong: gd.soLuong,
          donGia: gd.donGia,
          phi: 0,
          ngay: gd.ngay,
          noiGiaoDich: tenNguon(file.nguon),
          ghiChu: gd.dsMaNgoai.length > 1 ? `Gộp ${gd.dsMaNgoai.length} lệnh` : null,
          dsMaNgoai: gd.dsMaNgoai,
        })),
      },
      {
        onSuccess: (so) => {
          Toast.show({
            type: 'success',
            text1: `Đã nhập ${so} giao dịch từ ${tenNguon(file.nguon)}`,
            text2: 'Hoàn tác được ở màn nhập file',
          });
          navigation.goBack();
        },
      }
    );
  };

  const onHoanTac = async () => {
    if (!lanNhap) return;
    const dongY = await xacNhan(
      'Hoàn tác lần nhập?',
      `Xoá ${lanNhap.conLai} giao dịch đã nhập từ file ${
        lanNhap.tenFile ?? ''
      }. Coin đã thêm vào danh mục vẫn giữ.`,
      'Hoàn tác'
    );
    if (!dongY) return;
    hoanTac(lanNhap.id, {
      onSuccess: () => Toast.show({ type: 'success', text1: 'Đã hoàn tác lần nhập' }),
    });
  };

  if (!file) {
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <VStack space="xl">
          <VStack space="sm">
            <Text className="font-semibold text-muted-foreground">Nguồn</Text>
            <HStack className="flex-wrap gap-2">
              {DS_NGUON_NHAP.map((item) => {
                const dangChon = item === nguon;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: dangChon }}
                    onPress={() => setNguon(item)}
                    className={`rounded-full border px-4 py-2 active:opacity-70 ${
                      dangChon ? 'border-primary bg-primary/10' : 'border-border bg-secondary'
                    }`}
                  >
                    <Text
                      size="sm"
                      className={dangChon ? 'font-semibold text-primary' : 'text-foreground'}
                    >
                      {CAU_HINH_NGUON_NHAP[item].ten}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
            <Text size="xs" className="text-muted-foreground">
              Các sàn khác sẽ được bổ sung sau.
            </Text>
          </VStack>

          <VStack className="gap-3 rounded-2xl bg-secondary p-4">
            <Text className="font-semibold">
              Lấy file &quot;{cauHinhNguon.loaiFile}&quot; từ {cauHinhNguon.ten}
            </Text>
            {cauHinhNguon.dsBuoc.map((buoc, index) => (
              <HStack key={buoc} className="gap-3">
                <Text size="sm" className="w-5 font-semibold text-primary">
                  {index + 1}.
                </Text>
                <Text size="sm" className="flex-1">
                  {buoc}
                </Text>
              </HStack>
            ))}
            <Text size="xs" className="text-muted-foreground">
              Tên mục có thể khác chút tuỳ phiên bản {cauHinhNguon.ten}. Chỉ nhập phần đã khớp của
              các lệnh đã kết thúc, cặp định giá bằng USDT (USDC, FDUSD tính như USDT). Lệnh đã nhập
              trước đây tự bỏ qua nên có thể nhập lại file mới hơn. File chỉ đọc trên máy, app chỉ
              gửi ký hiệu coin (vd. BTC) lên CoinGecko để tìm coin tương ứng.
            </Text>
          </VStack>

          <Button className="h-12" isDisabled={dangChonFile} onPress={onChonFile}>
            {dangChonFile ? (
              <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />
            ) : (
              <Ionicon name="document-attach-outline" size={18} color={theme.PRIMARY_FOREGROUND} />
            )}
            <ButtonText>Chọn file CSV</ButtonText>
          </Button>

          {!!lanNhap && (
            <VStack className="gap-2 rounded-2xl bg-secondary p-4">
              <Text className="font-semibold">Lần nhập gần nhất</Text>
              <Text size="sm" className="text-muted-foreground">
                {lanNhap.conLai} giao dịch từ {tenNguon(lanNhap.nguon)} lúc{' '}
                {moment.utc(lanNhap.taoLuc).local().format(DATE_TIME_FORMAT)}
                {lanNhap.tenFile ? ` · ${lanNhap.tenFile}` : ''}
              </Text>
              <Button
                variant="outline"
                className="h-10 self-start"
                isDisabled={dangHoanTac}
                onPress={onHoanTac}
              >
                {dangHoanTac ? (
                  <ButtonSpinner color={theme.PRIMARY} />
                ) : (
                  <Ionicon name="arrow-undo-outline" size={16} color={theme.TEXT_PRIMARY} />
                )}
                <ButtonText>Hoàn tác lần nhập này</ButtonText>
              </Button>
            </VStack>
          )}
        </VStack>
      </ScrollView>
    );
  }

  return (
    <Box className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 112 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <VStack space="lg">
          <VStack className="gap-2 rounded-2xl bg-secondary p-4">
            <HStack className="items-start gap-3">
              <VStack className="flex-1 gap-0.5">
                <Text className="font-semibold" numberOfLines={2}>
                  {file.tenFile}
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  {tenNguon(file.nguon)} · {file.tenDinhDang}
                  {dsNgay.length
                    ? ` · ${isoSangNgayHienThi(dsNgay[0])} – ${isoSangNgayHienThi(
                        dsNgay[dsNgay.length - 1]
                      )}`
                    : ''}
                </Text>
              </VStack>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                disabled={dangChonFile}
                onPress={onChonFile}
                className="active:opacity-70"
              >
                <Text size="sm" className="font-medium text-primary">
                  Chọn file khác
                </Text>
              </Pressable>
            </HStack>
            <VStack className="gap-1 border-t border-border pt-2">
              <Text size="sm">{file.dsLenh.length} lệnh đã khớp</Text>
              {soDaNhap > 0 && (
                <Text size="sm" className="text-muted-foreground">
                  {soDaNhap} lệnh đã nhập trước đây, bỏ qua
                </Text>
              )}
              {boQuaTheoLyDo.map(([lyDo, { so, dsCap }]) => (
                <Text key={lyDo} size="sm" className="text-muted-foreground">
                  Bỏ qua {so} · {LY_DO_BO_QUA_LABEL[lyDo]}
                  {lyDo === ELY_DO_BO_QUA.KHONG_PHAI_USDT ? `: ${[...dsCap].join(', ')}` : ''}
                </Text>
              ))}
            </VStack>
          </VStack>

          {dsGiaoDich.length > 0 ? (
            <>
              <Checkbox
                chon={gop}
                tieuDe="Gộp lệnh cùng ngày"
                moTa="Các lệnh cùng coin, cùng chiều mua / bán trong 1 ngày thành 1 giao dịch (đơn giá bình quân)"
                onPress={() => {
                  setGop((giaTri) => !giaTri);
                  setChon({});
                }}
              />
              <Text size="xs" className="text-muted-foreground">
                File lịch sử lệnh không có phí giao dịch nên phí để 0. Phí sàn khi mua (thường 0,1%)
                hay trừ vào số coin nhận được: số coin thực có thể ít hơn một chút, sửa từng giao
                dịch sau khi nhập nếu cần.
              </Text>
              {dsNhom.map(([kyHieu, dsDongNhom]) => (
                <ImportCoinGroup
                  key={kyHieu}
                  cauHinh={cauHinh}
                  kyHieu={kyHieu}
                  coin={dsDongNhom[0].coin}
                  dangTim={dangTim && kyHieuCanTim.includes(kyHieu)}
                  dsDong={dsDongNhom}
                  onDoiCoin={(ma) => setCoinDaChon((cu) => ({ ...cu, [kyHieu]: ma }))}
                  onChon={(key, giaTri) => setChon((cu) => ({ ...cu, [key]: giaTri }))}
                />
              ))}
            </>
          ) : (
            <Text size="sm" className="py-6 text-center text-muted-foreground">
              {file.dsLenh.length
                ? 'Mọi lệnh trong file đã được nhập trước đây.'
                : 'File không có lệnh đã khớp nào để nhập.'}
            </Text>
          )}
        </VStack>
      </ScrollView>

      {dsGiaoDich.length > 0 && (
        <Box
          className="absolute bottom-0 left-0 right-0 border-t border-border bg-background px-4 pt-3"
          style={{ paddingBottom: insets.bottom + 12 }}
        >
          <Button className="h-12" isDisabled={dangNhap || !dsSeNhap.length} onPress={onNhap}>
            {dangNhap && <ButtonSpinner color={theme.PRIMARY_FOREGROUND} />}
            <ButtonText>
              {dsSeNhap.length ? `Nhập ${dsSeNhap.length} giao dịch` : 'Chưa chọn giao dịch nào'}
            </ButtonText>
          </Button>
        </Box>
      )}
    </Box>
  );
}
