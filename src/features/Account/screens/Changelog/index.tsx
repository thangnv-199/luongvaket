import moment from 'moment';
import { useEffect } from 'react';
import { ScrollView } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HStack } from 'src/components/ui/hstack';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { DATE_FORMAT, DATE_ISO_FORMAT } from 'src/constants';
import usePhienBanMoi from '../../hooks/usePhienBanMoi';
import { IPhienBan, LICH_SU_PHIEN_BAN } from '../../services';

const NHOM_THAY_DOI: { key: 'moi' | 'caiThien' | 'suaLoi'; nhan: string }[] = [
  { key: 'moi', nhan: 'Mới' },
  { key: 'caiThien', nhan: 'Cải thiện' },
  { key: 'suaLoi', nhan: 'Sửa lỗi' },
];

/** 1 phiên bản: số phiên bản, ngày, các nhóm thay đổi dạng gạch đầu dòng */
const PhienBanCard = ({ item, dangDung }: { item: IPhienBan; dangDung: boolean }) => (
  <VStack className="gap-3 rounded-2xl bg-secondary p-4">
    <HStack className="items-center gap-2">
      <Text className="flex-1 text-lg font-semibold">Phiên bản {item.phienBan}</Text>
      {dangDung && (
        <Text size="xs" className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
          Đang dùng
        </Text>
      )}
    </HStack>
    <Text size="sm" className="-mt-2 text-muted-foreground">
      {moment(item.ngay, DATE_ISO_FORMAT).format(DATE_FORMAT)}
    </Text>
    {NHOM_THAY_DOI.map(({ key, nhan }) =>
      item[key]?.length ? (
        <VStack key={key} className="gap-1.5">
          <Text size="sm" className="font-medium text-primary">
            {nhan}
          </Text>
          {item[key]!.map((dong) => (
            <HStack key={dong} className="gap-2">
              <Text size="sm" className="text-muted-foreground">
                •
              </Text>
              <Text size="sm" className="flex-1 leading-5">
                {dong}
              </Text>
            </HStack>
          ))}
        </VStack>
      ) : null
    )}
  </VStack>
);

/**
 * @screen
 * @description Có gì mới: thay đổi qua từng phiên bản (LICH_SU_PHIEN_BAN, mới nhất trước), đánh
 * dấu phiên bản đang dùng. Mở màn => ghi nhận đã xem (tắt nhãn "Mới" ở Thông tin ứng dụng)
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function Changelog() {
  const insets = useSafeAreaInsets();
  const phienBanHienTai = DeviceInfo.getVersion();
  const { danhDauDaXem } = usePhienBanMoi();

  useEffect(() => {
    danhDauDaXem();
  }, [danhDauDaXem]);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="lg">
        {LICH_SU_PHIEN_BAN.map((item) => (
          <PhienBanCard
            key={item.phienBan}
            item={item}
            dangDung={item.phienBan === phienBanHienTai}
          />
        ))}
      </VStack>
    </ScrollView>
  );
}
