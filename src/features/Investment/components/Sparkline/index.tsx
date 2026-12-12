import Svg, { Path } from 'react-native-svg';
import { useAppTheme } from 'src/configs/theme';

interface ISparklineProps {
  dsGia: number[];
  rong?: number;
  cao?: number;
}

/**
 * @component
 * @description Đồ thị nhỏ giá theo thời gian (không trục, không chạm): xanh khi điểm cuối >= điểm đầu,
 * đỏ khi giảm. Dưới 2 điểm => không vẽ
 */
export default function Sparkline({ dsGia, rong = 64, cao = 24 }: ISparklineProps) {
  const theme = useAppTheme();
  if (dsGia.length < 2) return null;
  const min = Math.min(...dsGia);
  const max = Math.max(...dsGia);
  const bienDo = max - min || 1;
  const d = dsGia
    .map((gia, index) => {
      const x = (index / (dsGia.length - 1)) * rong;
      const y = 1 + (1 - (gia - min) / bienDo) * (cao - 2);
      return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const mau = dsGia[dsGia.length - 1] >= dsGia[0] ? theme.SUCCESS_GREEN : theme.ERROR;
  return (
    <Svg width={rong} height={cao} pointerEvents="none">
      <Path d={d} stroke={mau} strokeWidth={1.5} fill="none" strokeLinejoin="round" />
    </Svg>
  );
}
