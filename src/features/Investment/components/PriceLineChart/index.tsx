import moment from 'moment';
import { RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { GestureDetector, PanGesture, usePanGesture } from 'react-native-gesture-handler';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { EKHUNG_BIEU_DO, ETIEN_TE, IDiemGia, INenGia } from '../../services';
import { formatGia, formatPhanTramLai, formatSoThapPhan, mauLaiLo } from '../../utils/common';
import { timNenTheoLuc } from '../../utils/crypto';

/** Xử lý chạm của biểu đồ, biểu đồ gắn vào khi render */
interface IXuLyCham {
  cham: (x: number) => void;
  tha: () => void;
}

/** Cử chỉ chạm / kéo trên biểu đồ (tạo ở màn chứa bằng useChamBieuDo) */
export interface IChamBieuDo {
  gesture: PanGesture;
  xuLyRef: RefObject<IXuLyCham | null>;
}

/**
 * @hook
 * @description Cử chỉ chạm / kéo trên biểu đồ giá (react-native-gesture-handler). Tạo ở màn chứa để
 * truyền cho ScrollView / RefreshControl của gesture-handler qua `requireToFail`: đang chạm biểu đồ thì
 * màn không cuộn, không kéo-để-tải-lại (responder của JS không chặn được cử chỉ native). Callback
 * đọc qua ref nên cử chỉ không đổi giữa các lần render
 */
export const useChamBieuDo = (): IChamBieuDo => {
  const xuLyRef = useRef<IXuLyCham | null>(null);
  const gesture = usePanGesture({
    minDistance: 0,
    runOnJS: true,
    onBegin: (event) => xuLyRef.current?.cham(event.x),
    onUpdate: (event) => xuLyRef.current?.cham(event.x),
    onFinalize: () => xuLyRef.current?.tha(),
  });
  return { gesture, xuLyRef };
};

interface IPriceLineChartProps {
  dsDiem: IDiemGia[];
  /** Cử chỉ chạm từ useChamBieuDo của màn chứa */
  cham: IChamBieuDo;
  /** Nến OHLC của khung (CoinGecko /ohlc) cho popup khi chạm. Chưa có => popup chỉ có giá tại mốc */
  dsNen?: INenGia[];
  khung: EKHUNG_BIEU_DO;
}

const CHIEU_CAO = 160;
/** Chừa trên / dưới để đường và chấm chọn không bị cắt */
const LE_DOC = 8;
const RONG_POPUP = 176;

const usdt = (gia: number) => formatGia(gia, ETIEN_TE.USDT);

/** Khoảng thời gian của nến: cùng ngày "08:00 – 12:00 11/12", khác ngày ghi đủ 2 đầu */
const khoangNen = (nen: INenGia, khung: EKHUNG_BIEU_DO) => {
  const dau = moment(nen.batDau);
  const cuoi = moment(nen.ketThuc);
  if (khung === EKHUNG_BIEU_DO.NAM) return `${dau.format('DD/MM')} – ${cuoi.format('DD/MM/YYYY')}`;
  return dau.isSame(cuoi, 'day')
    ? `${dau.format('HH:mm')} – ${cuoi.format('HH:mm DD/MM')}`
    : `${dau.format('HH:mm DD/MM')} – ${cuoi.format('HH:mm DD/MM')}`;
};

const DongPopup = ({
  nhan,
  giaTri,
  className,
}: {
  nhan: string;
  giaTri: string;
  className?: string;
}) => (
  <HStack className="justify-between gap-2">
    <Text size="xs" className="text-muted-foreground">
      {nhan}
    </Text>
    <Text size="xs" className={`font-medium ${className ?? ''}`}>
      {giaTri}
    </Text>
  </HStack>
);

/**
 * @component
 * @description Biểu đồ đường giá 1 coin (USDT) theo khung thời gian: màu xanh khi tăng, đỏ khi giảm
 * so với đầu khung. Chạm / kéo ngang để xem giá + thời điểm của mốc, kèm popup nến chứa mốc đó: mở,
 * đóng, cao, thấp, % tăng / giảm (đóng so với mở), % biên độ (cao so với thấp). Nến sau nến cuối của
 * CoinGecko là nến tạm tính từ điểm giá (timNenTheoLuc). Thả tay => về điểm cuối. Cử chỉ chạm qua
 * useChamBieuDo (không lẫn với cuộn / kéo-để-tải-lại của màn). Vẽ bằng
 * react-native-svg, rộng theo khung chứa (onLayout)
 */
export default function PriceLineChart({ dsDiem, dsNen = [], khung, cham }: IPriceLineChartProps) {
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

  /** Chạm ở toạ độ x => điểm gần nhất theo trục ngang */
  const chonTheoX = useCallback(
    (x: number) => {
      if (!toaDo.length) return;
      let gan = 0;
      for (let i = 1; i < toaDo.length; i++) {
        if (Math.abs(toaDo[i].x - x) < Math.abs(toaDo[gan].x - x)) gan = i;
      }
      setChon(gan);
    },
    [toaDo]
  );
  useEffect(() => {
    const { xuLyRef } = cham;
    xuLyRef.current = { cham: chonTheoX, tha: () => setChon(null) };
    return () => {
      xuLyRef.current = null;
    };
  }, [cham, chonTheoX]);

  if (dsDiem.length < 2) {
    return (
      <Text size="sm" className="py-10 text-center text-muted-foreground">
        Chưa có dữ liệu giá cho khung này
      </Text>
    );
  }

  const diemChon = chon === null ? cuoi : dsDiem[chon];
  const nen = chon === null ? null : timNenTheoLuc(dsNen, dsDiem, diemChon.luc);
  const phanTramNen = nen && nen.mo ? ((nen.dong - nen.mo) / nen.mo) * 100 : null;
  const bienDoNen = nen && nen.thap ? ((nen.cao - nen.thap) / nen.thap) * 100 : null;
  // 24h chỉ trong 1-2 ngày nên bỏ năm; khung dài có cả giờ để phân biệt các mốc trong ngày
  const dinhDangLuc = khung === EKHUNG_BIEU_DO.NGAY ? 'HH:mm DD/MM' : 'HH:mm DD/MM/YYYY';
  // Popup nằm phía đối diện ngón tay để không bị che
  const xChon = chon !== null ? toaDo[chon]?.x ?? 0 : 0;
  const popupBenTrai = xChon > rong / 2;

  return (
    <VStack space="xs">
      <Text size="sm" className="font-medium">
        {usdt(diemChon.gia)} USDT
      </Text>
      <Text size="xs" className="text-muted-foreground">
        {moment(diemChon.luc).format(dinhDangLuc)}
        {chon === null ? ' · chạm biểu đồ để xem từng mốc' : ''}
      </Text>

      <GestureDetector gesture={cham.gesture}>
        <View
          style={{ height: CHIEU_CAO }}
          onLayout={(event) => setRong(event.nativeEvent.layout.width)}
          accessibilityLabel="Biểu đồ giá, chạm hoặc kéo để xem giá từng mốc"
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

          {nen && (
            <VStack
              pointerEvents="none"
              className="absolute top-0 gap-0.5 rounded-xl border border-border bg-background px-3 py-2"
              style={[
                { width: RONG_POPUP },
                popupBenTrai ? { left: 0 } : { right: 0 },
                {
                  shadowColor: theme.BLACK,
                  shadowOpacity: 0.12,
                  shadowRadius: 6,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 4,
                },
              ]}
            >
              <Text size="xs" className="font-semibold">
                {nen.tamTinh ? 'Nến đang chạy (tạm tính)' : khoangNen(nen, khung)}
              </Text>
              {nen.tamTinh && (
                <Text size="xs" className="text-muted-foreground">
                  {khoangNen(nen, khung)}
                </Text>
              )}
              <DongPopup nhan="Giá mở" giaTri={usdt(nen.mo)} />
              <DongPopup nhan="Giá đóng" giaTri={usdt(nen.dong)} />
              <DongPopup nhan="Cao nhất" giaTri={usdt(nen.cao)} />
              <DongPopup nhan="Thấp nhất" giaTri={usdt(nen.thap)} />
              {phanTramNen !== null && (
                <DongPopup
                  nhan="Tăng/giảm"
                  giaTri={formatPhanTramLai(Math.round(phanTramNen * 100) / 100)}
                  className={mauLaiLo(phanTramNen)}
                />
              )}
              {bienDoNen !== null && (
                <DongPopup nhan="Biên độ" giaTri={`${formatSoThapPhan(bienDoNen, 2)}%`} />
              )}
            </VStack>
          )}
        </View>
      </GestureDetector>

      <HStack className="justify-between">
        <Text size="xs" className="text-muted-foreground">
          Thấp nhất {usdt(thap)}
        </Text>
        <Text size="xs" className="text-muted-foreground">
          Cao nhất {usdt(cao)}
        </Text>
      </HStack>
    </VStack>
  );
}
