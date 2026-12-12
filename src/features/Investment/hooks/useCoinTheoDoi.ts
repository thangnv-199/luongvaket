import { useCallback, useMemo } from 'react';
import Toast from 'react-native-toast-message';
import { ICoinTheoDoi, useBoCoinTheoDoi, useGetCoinTheoDoi, useThemCoinTheoDoi } from '../services';

/**
 * @hook
 * @description Danh sách coin theo dõi (SQLite) + bật / tắt theo dõi 1 coin (báo Toast). Dùng ở nút sao
 * màn chi tiết coin, nhấn giữ ở bảng giá và danh sách theo dõi
 */
const useCoinTheoDoi = () => {
  const { data, isLoading } = useGetCoinTheoDoi();
  const { mutate: them, isPending: dangThem } = useThemCoinTheoDoi();
  const { mutate: bo, isPending: dangBo } = useBoCoinTheoDoi();
  const dsTheoDoi = useMemo(() => data ?? [], [data]);
  const maTheoDoi = useMemo(() => new Set(dsTheoDoi.map((item) => item.ma)), [dsTheoDoi]);

  const dangTheoDoi = useCallback((ma: string) => maTheoDoi.has(ma), [maTheoDoi]);

  const batTat = useCallback(
    (coin: Pick<ICoinTheoDoi, 'ma' | 'ten' | 'tenNgan'>) => {
      if (maTheoDoi.has(coin.ma)) {
        bo(coin.ma, {
          onSuccess: () => Toast.show({ type: 'success', text1: `Đã bỏ theo dõi ${coin.tenNgan}` }),
        });
      } else {
        them(coin, {
          onSuccess: () =>
            Toast.show({ type: 'success', text1: `Đã thêm ${coin.tenNgan} vào theo dõi` }),
        });
      }
    },
    [maTheoDoi, bo, them]
  );

  return { dsTheoDoi, isLoading, dangTheoDoi, batTat, dangLuu: dangThem || dangBo };
};

export default useCoinTheoDoi;
