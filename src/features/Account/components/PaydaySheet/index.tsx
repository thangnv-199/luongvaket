import { useAtom } from 'jotai';
import BottomSheet from 'src/components/BottomSheet';
import { Button, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import {
  CUOI_TUAN_LUONG_LABEL,
  DS_CUOI_TUAN_LUONG,
  NGAY_CUOI_THANG,
  ngayNhanLuongAtom,
} from 'src/features/Salary/services';

const DS_NGAY = Array.from({ length: 31 }, (_, index) => index + 1);

interface IPaydaySheetProps {
  isOpen: boolean;
  onClose: () => void;
}

/** 1 ô chọn (ngày / cuối tháng / không đặt / quy tắc cuối tuần) */
function OChon({
  nhan,
  chon,
  onPress,
  className = '',
}: {
  nhan: string;
  chon: boolean;
  onPress: () => void;
  className?: string;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: chon }}
      onPress={onPress}
      className={`items-center justify-center rounded-lg border py-2 active:opacity-60 ${
        chon ? 'border-primary bg-primary-soft' : 'border-border'
      } ${className}`}
    >
      <Text size="sm" className={chon ? 'font-semibold text-primary' : 'text-foreground'}>
        {nhan}
      </Text>
    </Pressable>
  );
}

/**
 * @component
 * @description Chọn ngày nhận lương hằng tháng (trượt từ dưới lên): lưới ngày 1–31 (tháng ngắn hơn =>
 * ngày cuối tháng), Cuối tháng, Không đặt; khi rơi vào thứ Bảy / Chủ nhật: giữ nguyên / nhận sớm thứ
 * Sáu / nhận muộn thứ Hai. Lưu ngay khi chọn (ngayNhanLuongAtom)
 */
export default function PaydaySheet({ isOpen, onClose }: IPaydaySheetProps) {
  const [cauHinh, setCauHinh] = useAtom(ngayNhanLuongAtom);
  const chonNgay = (ngay: number | null) => setCauHinh({ ...cauHinh, ngay });

  return (
    <BottomSheet
      isOpen={isOpen}
      tieuDe="Ngày nhận lương"
      onClose={onClose}
      footer={
        <Button className="h-11" onPress={onClose}>
          <ButtonText>Xong</ButtonText>
        </Button>
      }
    >
      <VStack className="gap-4 pb-3">
        <HStack className="flex-wrap" style={{ gap: 6 }}>
          {DS_NGAY.map((ngay) => (
            <OChon
              key={ngay}
              nhan={String(ngay)}
              chon={cauHinh.ngay === ngay}
              onPress={() => chonNgay(ngay)}
              className="w-[12.5%] grow-0"
            />
          ))}
        </HStack>
        <HStack style={{ gap: 8 }}>
          <OChon
            nhan="Cuối tháng"
            chon={cauHinh.ngay === NGAY_CUOI_THANG}
            onPress={() => chonNgay(NGAY_CUOI_THANG)}
            className="flex-1"
          />
          <OChon
            nhan="Không đặt"
            chon={cauHinh.ngay === null}
            onPress={() => chonNgay(null)}
            className="flex-1"
          />
        </HStack>
        <Text size="xs" className="text-muted-foreground">
          Chọn ngày 29–31 thì tháng ngắn hơn tính là ngày cuối tháng.
        </Text>

        <VStack className="gap-2">
          <Text className="font-medium">Nếu rơi vào thứ Bảy / Chủ nhật</Text>
          {DS_CUOI_TUAN_LUONG.map((item) => (
            <OChon
              key={item}
              nhan={CUOI_TUAN_LUONG_LABEL[item]}
              chon={cauHinh.cuoiTuan === item}
              onPress={() => setCauHinh({ ...cauHinh, cuoiTuan: item })}
            />
          ))}
        </VStack>
      </VStack>
    </BottomSheet>
  );
}
