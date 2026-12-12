import { useState } from 'react';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import useCoinTheoDoi from '../../hooks/useCoinTheoDoi';
import CoinMarketList from '../CoinMarketList';
import CoinWatchList from '../CoinWatchList';

type TLoc = 'theo_doi' | 'tat_ca';

/**
 * @component
 * @description Tab Thị trường tiền số: 2 chip lọc [★ Theo dõi] [Tất cả] trên bảng giá (không dùng thêm thanh
 * chuyển tab chồng lên thanh Tài sản / Thị trường / Giao dịch của màn). Mở lần đầu: có coin theo dõi => Theo dõi, chưa
 * có => Tất cả (chưa đọc xong SQLite thì chưa hiện)
 */
export default function CoinPriceSection() {
  const theme = useAppTheme();
  const { dsTheoDoi, isLoading } = useCoinTheoDoi();
  const [locChon, setLocChon] = useState<TLoc | null>(null);
  const loc = locChon ?? (isLoading ? null : dsTheoDoi.length ? 'theo_doi' : 'tat_ca');
  if (!loc) return null;

  const chip = (ma: TLoc, nhan: string, sao = false) => {
    const chon = loc === ma;
    return (
      <Pressable
        key={ma}
        accessibilityRole="radio"
        accessibilityState={{ selected: chon }}
        onPress={() => setLocChon(ma)}
        className={`flex-row items-center gap-1 rounded-full border px-3.5 py-1.5 ${
          chon ? 'border-primary bg-primary/10' : 'border-border'
        }`}
      >
        {sao && (
          <Ionicon
            name={chon ? 'star' : 'star-outline'}
            size={14}
            color={chon ? theme.PRIMARY : theme.TEXT_SECONDARY}
          />
        )}
        <Text size="sm" className={chon ? 'font-medium text-primary' : 'text-muted-foreground'}>
          {nhan}
        </Text>
      </Pressable>
    );
  };

  return (
    <VStack space="md">
      <HStack className="gap-2" accessibilityRole="radiogroup">
        {chip('tat_ca', 'Tất cả')}
        {chip('theo_doi', 'Theo dõi', true)}
      </HStack>
      {loc === 'theo_doi' ? <CoinWatchList /> : <CoinMarketList />}
    </VStack>
  );
}
