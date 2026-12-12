import moment from 'moment';
import { useMemo, useState } from 'react';
import { GestureResponderEvent, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { EKHUNG_BIEU_DO, ETIEN_TE, IDiemGia } from '../../services';
import { formatGia, formatPhanTramLai, mauLaiLo } from '../../utils/common';

interface IPriceLineChartProps {
  dsDiem: IDiemGia[];
  khung: EKHUNG_BIEU_DO;
}

const CHIEU_CAO = 160;
/** Chừa trên / dưới để đường và chấm chọn không bị cắt */
const LE_DOC = 8;

/**
 * @component
 * @description Biểu đồ đường giá 1 coin (USDT) theo khung thời gian: màu xanh khi tăng, đỏ khi giảm
 * so với đầu khung. Chạm / kéo ngang trên biểu đồ để xem giá tại thời điểm đó, thả tay => về điểm
 * cuối. Vẽ bằng react-native-svg, rộng theo khung chứa (onLayout)
 */
export default function PriceLineChart({ dsDiem, khung }: IPriceLineChartProps) {
  const theme = useAppTheme();
  const [rong, setRong] = useState(0);
  const [chon, setChon] = useState<number | null>(null);

  const dau = dsDiem[0];
  const cuoi = dsDiem[dsDiem.length - 1];
  const tang = !!dau && !!cuoi && cuoi.gia >= dau.gia;
  const mau = tang ? theme.SUCCESS_GREEN : theme.ERROR;

  const { duong, vung, toaDo, thap, cao } = useMemo(() => {
    if (dsDiem.length < 2 || !rong) {
      return { duong: '', vung: '', toaDo: [] as { x: number; y: number }[], thap: 0, cao: 0 };
    }
    const dsGia = dsDiem.map((item) => item.gia);
    const min = Math.min(...dsGia);
    const max = Math.max(...dsGia);
    const bienDo = max - min || max || 1;
    const batDau = dsDiem[0].luc;
    const khoangThoiGian = dsDiem[dsDiem.length - 1].luc - batDau || 1;
    const diem = dsDiem.map((item) => ({
      x: ((item.luc - batDau) / khoangThoiGian) * rong,
      y: LE_DOC + (1 - (item.gia - min) / bienDo) * (CHIEU_CAO - LE_DOC * 2),
    }));
    const d = diem
      .map((item, index) => `${index ? 'L' : 'M'}${item.x.toFixed(1)},${item.y.toFixed(1)}`)
      .join(' ');
    return {
      duong: d,
      vung: `${d} L${rong},${CHIEU_CAO} L0,${CHIEU_CAO} Z`,
      toaDo: diem,
      thap: min,
      cao: max,
    };
  }, [dsDiem, rong]);

  if (dsDiem.length < 2) {
    return (
      <Text size="sm" className="py-10 text-center text-muted-foreground">
        Chưa có dữ liệu giá cho khung này
      </Text>
    );
  }

  const diemChon = chon === null ? cuoi : dsDiem[chon];
  const phanTram = ((diemChon.gia - dau.gia) / dau.gia) * 100;
  const dinhDangLuc = khung === EKHUNG_BIEU_DO.NGAY ? 'HH:mm DD/MM' : 'DD/MM/YYYY';

  /** Chạm ở toạ độ x => điểm gần nhất theo trục ngang */
  const chonTheoX = (event: GestureResponderEvent) => {
    if (!toaDo.length) return;
    const x = event.nativeEvent.locationX;
    let gan = 0;
    for (let i = 1; i < toaDo.length; i++) {
      if (Math.abs(toaDo[i].x - x) < Math.abs(toaDo[gan].x - x)) gan = i;
    }
    setChon(gan);
  };

  return (
    <VStack space="xs">
      <HStack className="items-baseline justify-between gap-2">
        <Text size="sm" className="font-medium">
          {formatGia(diemChon.gia, ETIEN_TE.USDT)} USDT
        </Text>
        <Text size="sm" className={`font-medium ${mauLaiLo(phanTram)}`}>
          {formatPhanTramLai(Math.round(phanTram * 100) / 100)}
        </Text>
      </HStack>
      <Text size="xs" className="text-muted-foreground">
        {chon === null
          ? `So với đầu khung · ${moment(dau.luc).format(dinhDangLuc)}`
          : moment(diemChon.luc).format(dinhDangLuc)}
      </Text>

      <View
        style={{ height: CHIEU_CAO }}
        onLayout={(event) => setRong(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Đang kéo trên biểu đồ thì không nhường cho ScrollView
        onResponderTerminationRequest={() => false}
        onResponderGrant={chonTheoX}
        onResponderMove={chonTheoX}
        onResponderRelease={() => setChon(null)}
        onResponderTerminate={() => setChon(null)}
        accessibilityLabel={`Biểu đồ giá, ${formatPhanTramLai(
          Math.round(phanTram * 100) / 100
        )} trong khung đang chọn`}
      >
        {!!rong && (
          <Svg width={rong} height={CHIEU_CAO} pointerEvents="none">
            <Defs>
              <LinearGradient id="nenBieuDo" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={mau} stopOpacity={0.25} />
                <Stop offset="1" stopColor={mau} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path d={vung} fill="url(#nenBieuDo)" />
            <Path d={duong} stroke={mau} strokeWidth={2} fill="none" strokeLinejoin="round" />
            {chon !== null && toaDo[chon] && (
              <>
                <Line
                  x1={toaDo[chon].x}
                  x2={toaDo[chon].x}
                  y1={0}
                  y2={CHIEU_CAO}
                  stroke={theme.TEXT_TERNARY}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
                <Circle
                  cx={toaDo[chon].x}
                  cy={toaDo[chon].y}
                  r={5}
                  fill={mau}
                  stroke={theme.BACKGROUND_PRIMARY}
                  strokeWidth={2}
                />
              </>
            )}
          </Svg>
        )}
      </View>

      <HStack className="justify-between">
        <Text size="xs" className="text-muted-foreground">
          Thấp nhất {formatGia(thap, ETIEN_TE.USDT)}
        </Text>
        <Text size="xs" className="text-muted-foreground">
          Cao nhất {formatGia(cao, ETIEN_TE.USDT)}
        </Text>
      </HStack>
    </VStack>
  );
}
