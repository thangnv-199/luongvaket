import { Fragment } from 'react';
import { Ionicon } from 'src/components/Icons';
import { Box } from 'src/components/ui/box';
import { Divider } from 'src/components/ui/divider';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppTheme } from 'src/configs/theme';
import {
  HINH_THUC_LAM_VIEC_LABEL,
  IMucLuong,
  INhomCongTy,
  INoiLamViec,
  LOAI_LUONG_LABEL,
} from '../../services';
import { formatKhoangThoiGian, formatLuong, formatSoThang, tongSoThang } from '../../utils';

interface ICompanyTimelineItemProps {
  data: INhomCongTy;
  /** Mục đầu => không vẽ đường nối phía trên chấm */
  isFirst: boolean;
  /** Mục cuối => không vẽ đường nối phía dưới chấm */
  isLast: boolean;
  /** Lương theo vị trí (mới nhất trước), hiện mức gần nhất dưới mỗi vị trí */
  luongTheoViTri: Map<number, IMucLuong[]>;
  hienLuong: boolean;
  onPressViTri: (item: INoiLamViec) => void;
}

/**
 * @component
 * @description 1 mốc trên dòng thời gian: 1 công ty + các vị trí (bấm vào vị trí để sửa)
 */
export default function CompanyTimelineItem({
  data,
  isFirst,
  isLast,
  luongTheoViTri,
  hienLuong,
  onPressViTri,
}: ICompanyTimelineItemProps) {
  const theme = useAppTheme();
  const diaDiem = data.viTri.find((item) => item.diaDiem)?.diaDiem;
  const nhieuViTri = data.viTri.length > 1;

  return (
    <HStack className="gap-3">
      {/* Cột dòng thời gian: đoạn nối trên + chấm + đoạn nối dưới. Không có margin giữa các mục
          nên đoạn dưới của mục này nối liền đoạn trên của mục sau */}
      <VStack className="w-4 items-center">
        <Box className={`h-5 w-0.5 ${isFirst ? '' : 'bg-input'}`} />
        <Box
          className={`h-3.5 w-3.5 rounded-full border-2 ${
            data.dangLam ? 'border-primary bg-primary' : 'border-input bg-background'
          }`}
        />
        <Box className={`w-0.5 flex-1 ${isLast ? '' : 'bg-input'}`} />
      </VStack>

      <VStack className="mb-4 flex-1 rounded-2xl bg-secondary px-4 py-3">
        <HStack className="items-start gap-2">
          <Text size="lg" className="flex-1 font-semibold">
            {data.tenCongTy}
          </Text>
          {data.dangLam && (
            <Box className="rounded-full bg-success-green/15 px-2 py-0.5">
              <Text size="xs" className="font-medium text-success-green">
                Hiện tại
              </Text>
            </Box>
          )}
        </HStack>
        <Text size="sm" className="text-muted-foreground">
          {formatSoThang(data.soThang)}
          {diaDiem ? ` · ${diaDiem}` : ''}
        </Text>

        {data.viTri.map((item, index) => {
          const luongGanNhat = luongTheoViTri.get(item.id)?.[0];
          return (
            <Fragment key={item.id}>
              <Divider className={index === 0 ? 'my-2.5' : 'my-2 opacity-50'} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sửa ${item.chucDanh} tại ${item.tenCongTy}`}
                onPress={() => onPressViTri(item)}
                className="active:opacity-60"
              >
                <Text className="font-medium">{item.chucDanh}</Text>
                <Text size="sm" className="text-muted-foreground">
                  {formatKhoangThoiGian(item)}
                  {/* 1 vị trí thì thời gian đã có ở dòng công ty */}
                  {nhieuViTri ? ` · ${formatSoThang(tongSoThang([item]))}` : ''}
                  {item.hinhThuc ? ` · ${HINH_THUC_LAM_VIEC_LABEL[item.hinhThuc]}` : ''}
                </Text>
                {!!luongGanNhat && (
                  <HStack className="mt-1 items-center gap-1.5">
                    <Ionicon name="cash-outline" size={16} color={theme.SUCCESS_GREEN} />
                    <Text size="sm" className="font-medium">
                      {formatLuong(luongGanNhat.soTien, hienLuong)}
                    </Text>
                    <Text size="sm" className="text-muted-foreground">
                      {LOAI_LUONG_LABEL[luongGanNhat.loai]}
                    </Text>
                  </HStack>
                )}
                {!!item.moTa && (
                  <Text size="sm" numberOfLines={2} className="mt-1">
                    {item.moTa}
                  </Text>
                )}
              </Pressable>
            </Fragment>
          );
        })}
      </VStack>
    </HStack>
  );
}
