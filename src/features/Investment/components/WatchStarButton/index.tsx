import { Ionicon } from 'src/components/Icons';
import { Pressable } from 'src/components/ui/pressable';
import { useAppTheme } from 'src/configs/theme';
import useCoinTheoDoi from '../../hooks/useCoinTheoDoi';
import { ICoinTheoDoi } from '../../services';

/**
 * @component
 * @description Nút sao trên header màn chi tiết coin: bật / tắt theo dõi coin
 */
export default function WatchStarButton({
  coin,
}: {
  coin: Pick<ICoinTheoDoi, 'ma' | 'ten' | 'tenNgan'>;
}) {
  const theme = useAppTheme();
  const { dangTheoDoi, batTat, dangLuu, isLoading } = useCoinTheoDoi();
  const daTheoDoi = dangTheoDoi(coin.ma);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={daTheoDoi ? `Bỏ theo dõi ${coin.tenNgan}` : `Theo dõi ${coin.tenNgan}`}
      accessibilityState={{ selected: daTheoDoi }}
      hitSlop={8}
      disabled={dangLuu || isLoading}
      onPress={() => batTat(coin)}
      className="px-2 active:opacity-60"
    >
      <Ionicon name={daTheoDoi ? 'star' : 'star-outline'} size={22} color={theme.PRIMARY} />
    </Pressable>
  );
}
