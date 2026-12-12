import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Ionicon } from 'src/components/Icons';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import {
  ENHOM_MOC_SU_NGHIEP,
  IDichMocSuNghiep,
  IMocSuNghiep,
  ITomTatSuNghiep,
  NHOM_MOC_SU_NGHIEP_LABEL,
} from '../../services';
import { formatPhanTram, formatSoThang } from '../../utils';
import { formatHeSo } from '../../utils/career';
import CareerBand from '../CareerBand';
import CareerMilestoneItem from '../CareerMilestoneItem';

/** 1 ô số liệu */
const OSoLieu = ({ giaTri, nhan }: { giaTri: string; nhan: string }) => (
  <VStack className="min-w-[45%] flex-1 gap-0.5">
    <Text className="font-semibold">{giaTri}</Text>
    <Text size="xs" className="text-muted-foreground">
      {nhan}
    </Text>
  </VStack>
);

/** Chip lọc */
const Chip = ({
  nhan,
  selected,
  onPress,
}: {
  nhan: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <Pressable
    accessibilityRole="radio"
    accessibilityState={{ selected }}
    onPress={onPress}
    className={`rounded-full border px-3.5 py-1.5 ${
      selected ? 'border-primary bg-primary/10' : 'border-border'
    }`}
  >
    <Text size="sm" className={selected ? 'font-medium text-primary' : 'text-foreground'}>
      {nhan}
    </Text>
  </Pressable>
);

interface ICareerTimelineSectionProps {
  dsMoc: IMocSuNghiep[];
  tomTat: ITomTatSuNghiep;
  hienLuong: boolean;
}

/**
 * @component
 * @description Tab "Cột mốc" ở màn Nơi làm việc: số liệu bổ sung cho tóm tắt chung (đổi vị trí,
 * tăng lương, trung bình mỗi công ty, lương ×N + tăng mỗi năm), dải thời gian theo công ty, lọc
 * theo nhóm, danh sách mốc theo năm (mới nhất trước). Bấm mốc => mở form dữ liệu tương ứng
 */
export default function CareerTimelineSection({
  dsMoc,
  tomTat,
  hienLuong,
}: ICareerTimelineSectionProps) {
  const theme = useAppTheme();
  const navigation = useAppNavigation();
  const [nhomLoc, setNhomLoc] = useState<ENHOM_MOC_SU_NGHIEP | null>(null);

  const moForm = (dich: IDichMocSuNghiep) => {
    switch (dich.manHinh) {
      case 'noiLamViec':
        return navigation.navigate(SCREENS_NAME.WORKPLACE_FORM, {
          noiLamViecId: dich.noiLamViecId,
        });
      case 'mucLuong':
        return navigation.navigate(SCREENS_NAME.SALARY_FORM, {
          noiLamViecId: dich.noiLamViecId,
          mucLuongId: dich.mucLuongId,
        });
      case 'thuNhapKhac':
        return navigation.navigate(SCREENS_NAME.OTHER_INCOME_FORM, {
          thuNhapKhacId: dich.thuNhapKhacId,
        });
      case 'mocTuThem':
        return navigation.navigate(SCREENS_NAME.CAREER_MILESTONE_FORM, { mocId: dich.mocId });
    }
  };

  const dsHienThi = nhomLoc ? dsMoc.filter((item) => item.nhom === nhomLoc) : dsMoc;

  return (
    <VStack space="xl">
      {tomTat.dsDoan.length > 0 && (
        <VStack className="gap-4 rounded-2xl bg-secondary p-4">
          <HStack className="flex-wrap gap-y-3">
            <OSoLieu giaTri={`${tomTat.soLanDoiViTri}`} nhan="Lần đổi vị trí" />
            <OSoLieu giaTri={`${tomTat.soLanTangLuong}`} nhan="Lần tăng lương" />
            <OSoLieu
              giaTri={formatSoThang(tomTat.trungBinhMoiCongTy)}
              nhan="Trung bình mỗi công ty"
            />
            {tomTat.heSoLuong !== null && (
              <OSoLieu
                giaTri={
                  tomTat.tangTrungBinhNam !== null
                    ? `${formatHeSo(tomTat.heSoLuong)} · ${formatPhanTram(
                        tomTat.tangTrungBinhNam
                      )}/năm`
                    : formatHeSo(tomTat.heSoLuong)
                }
                nhan="Lương so với lúc đầu"
              />
            )}
          </HStack>
          <CareerBand dsDoan={tomTat.dsDoan} />
        </VStack>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <HStack className="gap-2">
          <Chip nhan="Tất cả" selected={!nhomLoc} onPress={() => setNhomLoc(null)} />
          {Object.values(ENHOM_MOC_SU_NGHIEP).map((nhom) => (
            <Chip
              key={nhom}
              nhan={NHOM_MOC_SU_NGHIEP_LABEL[nhom]}
              selected={nhomLoc === nhom}
              onPress={() => setNhomLoc(nhom)}
            />
          ))}
        </HStack>
      </ScrollView>

      {dsHienThi.length ? (
        <VStack>
          {dsHienThi.map((moc, index) => {
            const nam = moc.thang.slice(0, 4);
            const namMoi = index === 0 || dsHienThi[index - 1].thang.slice(0, 4) !== nam;
            const cuoiNam =
              index === dsHienThi.length - 1 || dsHienThi[index + 1].thang.slice(0, 4) !== nam;
            return (
              <VStack key={moc.key}>
                {namMoi && (
                  <Text size="lg" className="mb-3 font-semibold">
                    {nam}
                  </Text>
                )}
                <CareerMilestoneItem
                  moc={moc}
                  isLast={cuoiNam}
                  hienLuong={hienLuong}
                  onPress={moc.dich ? () => moForm(moc.dich!) : undefined}
                />
              </VStack>
            );
          })}
        </VStack>
      ) : (
        <VStack className="items-center gap-2 py-6">
          <Ionicon name="star-outline" size={28} color={theme.TEXT_TERNARY} />
          <Text className="text-center text-muted-foreground">
            {nhomLoc === ENHOM_MOC_SU_NGHIEP.TU_THEM
              ? 'Chưa có mốc tự thêm. Bấm + để ghi lại chứng chỉ, khen thưởng, dự án...'
              : 'Chưa có mốc nào'}
          </Text>
        </VStack>
      )}
    </VStack>
  );
}
