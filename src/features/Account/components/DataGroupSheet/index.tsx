import { useEffect, useMemo, useState } from 'react';
import BottomSheet from 'src/components/BottomSheet';
import { Ionicon } from 'src/components/Icons';
import { Button, ButtonText } from 'src/components/ui/button';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import { ENHOM_DU_LIEU, IThongKeDuLieu, NHOM_DU_LIEU } from '../../services';
import { formatDungLuong } from '../../utils';

interface IDataGroupSheetProps {
  isOpen: boolean;
  onClose: () => void;
  tieuDe: string;
  thongKe: IThongKeDuLieu;
  /** Các nhóm cho chọn (theo thứ tự hiện). Nhóm không có dữ liệu bị ẩn (cài đặt luôn hiện) */
  dsNhomChoChon: ENHOM_DU_LIEU[];
  /** Mở lên đã chọn sẵn mọi nhóm (sao lưu) hay chưa chọn gì (xoá) */
  chonSanHet?: boolean;
  /** Xoá => đỏ */
  nguyHiem?: boolean;
  moTaToanBo: string;
  /** Nhãn nút theo số nhóm chọn; chonHet = đã chọn mọi nhóm đang hiện */
  nhanNut: (soNhom: number, chonHet: boolean) => string;
  /** chonHet = đã chọn mọi nhóm đang hiện (nhóm ẩn đều trống) => làm như toàn bộ */
  onXacNhan: (dsNhom: ENHOM_DU_LIEU[], chonHet: boolean) => void;
}

const DongChon = ({
  chon,
  tieuDe,
  moTa,
  phu,
  mauChon,
  onPress,
}: {
  chon: boolean;
  tieuDe: string;
  moTa?: string;
  phu?: string;
  mauChon: string;
  onPress: () => void;
}) => {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: chon }}
      onPress={onPress}
      className="flex-row items-center gap-3 py-3 active:opacity-70"
    >
      <Ionicon
        name={chon ? 'checkbox' : 'square-outline'}
        size={22}
        color={chon ? mauChon : theme.TEXT_TERNARY}
      />
      <VStack className="flex-1">
        <Text className="font-medium">{tieuDe}</Text>
        {!!moTa && (
          <Text size="xs" className="text-muted-foreground">
            {moTa}
          </Text>
        )}
      </VStack>
      {!!phu && (
        <Text size="sm" className="text-muted-foreground">
          {phu}
        </Text>
      )}
    </Pressable>
  );
};

/**
 * @component
 * @description Chọn nhóm dữ liệu (NHOM_DU_LIEU) để xoá (màn Quản lý dữ liệu) hoặc sao lưu: chỉ hiện
 * nhóm đang có dữ liệu kèm số bản ghi (cài đặt tính toán luôn hiện), dòng "Toàn bộ dữ liệu" chọn/bỏ
 * mọi nhóm
 */
export default function DataGroupSheet({
  isOpen,
  onClose,
  tieuDe,
  thongKe,
  dsNhomChoChon,
  chonSanHet = false,
  nguyHiem = false,
  moTaToanBo,
  nhanNut,
  onXacNhan,
}: IDataGroupSheetProps) {
  const theme = useAppTheme();
  const mauChon = nguyHiem ? theme.ERROR : theme.PRIMARY;
  const [dsChon, setDsChon] = useState<ENHOM_DU_LIEU[]>([]);

  const dsNhom = useMemo(() => {
    const soDong = Object.fromEntries(thongKe.soBanGhi.map((item) => [item.bang, item.soDong]));
    return dsNhomChoChon
      .map((nhom) => {
        const tong = NHOM_DU_LIEU[nhom].dsBang.reduce((sum, bang) => sum + (soDong[bang] ?? 0), 0);
        if (nhom === ENHOM_DU_LIEU.DU_PHONG) {
          return {
            nhom,
            hien: thongKe.dungLuongDuPhong > 0,
            phu: formatDungLuong(thongKe.dungLuongDuPhong),
          };
        }
        return {
          nhom,
          hien: tong > 0 || nhom === ENHOM_DU_LIEU.CAI_DAT,
          phu: tong > 0 ? tong.toLocaleString('vi-VN') : undefined,
        };
      })
      .filter((item) => item.hien);
  }, [thongKe, dsNhomChoChon]);

  useEffect(() => {
    if (isOpen) setDsChon(chonSanHet ? dsNhom.map((item) => item.nhom) : []);
    // Chỉ đặt lại lúc mở, thống kê đổi khi đang mở thì giữ lựa chọn
  }, [isOpen]);

  const chonHet = dsNhom.every((item) => dsChon.includes(item.nhom));

  const doiChon = (nhom: ENHOM_DU_LIEU) =>
    setDsChon((cu) => (cu.includes(nhom) ? cu.filter((item) => item !== nhom) : [...cu, nhom]));

  return (
    <BottomSheet
      isOpen={isOpen}
      tieuDe={tieuDe}
      onClose={onClose}
      footer={
        <Button
          variant={nguyHiem ? 'destructive' : 'default'}
          className="h-12"
          isDisabled={!dsChon.length}
          onPress={() => onXacNhan(dsChon, chonHet)}
        >
          <ButtonText>{nhanNut(dsChon.length, chonHet)}</ButtonText>
        </Button>
      }
    >
      <DongChon
        chon={chonHet}
        tieuDe="Toàn bộ dữ liệu"
        moTa={moTaToanBo}
        mauChon={mauChon}
        onPress={() => setDsChon(chonHet ? [] : dsNhom.map((item) => item.nhom))}
      />
      <VStack className="border-t border-border">
        {dsNhom.map(({ nhom, phu }) => (
          <DongChon
            key={nhom}
            chon={dsChon.includes(nhom)}
            tieuDe={NHOM_DU_LIEU[nhom].ten}
            moTa={NHOM_DU_LIEU[nhom].moTa}
            phu={phu}
            mauChon={mauChon}
            onPress={() => doiChon(nhom)}
          />
        ))}
      </VStack>
    </BottomSheet>
  );
}
