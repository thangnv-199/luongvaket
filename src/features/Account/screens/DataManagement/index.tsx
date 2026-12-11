import { useState } from 'react';
import { ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Ionicon } from 'src/components/Icons';
import { Button, ButtonSpinner, ButtonText } from 'src/components/ui/button';
import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';
import { xacThucThietBi } from 'src/features/AppLock/services';
import useXuatCsvGiaoDich from 'src/features/Investment/hooks/useXuatCsvGiaoDich';
import useRefreshQueryOnScreenFocus from 'src/hooks/useRefreshQueryOnScreenFocus';
import useTrangThaiSaoLuu from '../../hooks/useTrangThaiSaoLuu';
import DataGroupSheet from '../../components/DataGroupSheet';
import {
  DS_NHOM_DU_LIEU,
  ENHOM_DU_LIEU,
  laChonHet,
  NHAN_BANG,
  NHOM_DU_LIEU,
  useGetThongKeDuLieu,
  xoaDuLieuTheoNhom,
} from '../../services';
import { formatDungLuong } from '../../utils';
import { khoiDongLai, xacNhan } from '../../utils/dialog';

const Dong = ({ nhan, giaTri }: { nhan: string; giaTri: string | number }) => (
  <HStack className="items-center justify-between gap-3 py-2">
    <Text size="sm" className="flex-1 text-muted-foreground">
      {nhan}
    </Text>
    <Text size="sm" className="font-medium">
      {giaTri}
    </Text>
  </HStack>
);

const TieuDe = ({ children }: { children: string }) => (
  <Text className="font-semibold text-muted-foreground">{children}</Text>
);

/**
 * @screen
 * @description Quản lý dữ liệu: dung lượng + số bản ghi từng loại (SQLite), xoá dữ liệu theo nhóm
 * chọn hoặc toàn bộ (DataGroupSheet, xác nhận + vân tay/mã PIN, rồi khởi động lại app), xuất giao dịch đầu tư ra CSV. Phiên bản app, phiên bản dữ liệu ở màn
 * Thông tin ứng dụng
 * @author thangnv
 * @createdAt 10/12/2026
 */
export default function DataManagement() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const navigation = useAppNavigation();
  const { data: thongKe, isLoading, refetch } = useGetThongKeDuLieu();
  const { moTa: moTaSaoLuu, canNhac } = useTrangThaiSaoLuu();
  const [dangXoa, setDangXoa] = useState(false);
  const [moXoa, setMoXoa] = useState(false);
  const { dangXuat, xuat: xuatCsv } = useXuatCsvGiaoDich();
  useRefreshQueryOnScreenFocus(refetch);

  const dsCoDuLieu = (thongKe?.soBanGhi ?? [])
    .filter((item) => item.soDong > 0)
    .sort((a, b) => b.soDong - a.soDong);
  const soGiaoDichDauTu =
    thongKe?.soBanGhi.find((item) => item.bang === 'giao_dich_dau_tu')?.soDong ?? 0;

  const onXoa = async (dsNhom: ENHOM_DU_LIEU[]) => {
    setMoXoa(false);
    const toanBo = laChonHet(dsNhom);
    const xacNhanXoa = toanBo
      ? await xacNhan(
          'Xoá toàn bộ dữ liệu?',
          'Mọi thông tin cá nhân, công việc, lương, thu nhập, BHXH, đầu tư và cài đặt tính toán trên máy này sẽ bị xoá vĩnh viễn, không hoàn tác được. Hãy sao lưu trước nếu cần giữ lại.',
          'Xoá tất cả'
        )
      : await xacNhan(
          `Xoá ${dsNhom.length} mục dữ liệu?`,
          `${dsNhom
            .map((nhom) => `• ${NHOM_DU_LIEU[nhom].ten}`)
            .join(
              '\n'
            )}\n\nDữ liệu sẽ bị xoá vĩnh viễn, không hoàn tác được. Hãy sao lưu trước nếu cần giữ lại.`,
          'Xoá'
        );
    if (!xacNhanXoa) return;
    // Luôn hỏi vân tay/mã PIN (kể cả khi chưa bật khoá app). Máy chưa đặt khoá màn hình => chỉ
    // cần xác nhận ở trên
    if ((await xacThucThietBi('Xác thực để xoá dữ liệu')) === 'cancel') return;

    setDangXoa(true);
    try {
      await xoaDuLieuTheoNhom(dsNhom);
      khoiDongLai(toanBo ? 'Đã xoá toàn bộ dữ liệu' : 'Đã xoá dữ liệu đã chọn');
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Không xoá được dữ liệu', text2: String(error) });
    } finally {
      setDangXoa(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
      showsVerticalScrollIndicator={false}
    >
      <VStack space="xl">
        <HStack className="rounded-2xl bg-secondary p-4">
          <VStack className="flex-1 items-center gap-0.5">
            <Text size="xs" className="text-muted-foreground">
              Bản ghi
            </Text>
            <Text size="xl" className="font-semibold text-primary">
              {thongKe ? thongKe.tongBanGhi.toLocaleString('vi-VN') : '–'}
            </Text>
          </VStack>
          <VStack className="flex-1 items-center gap-0.5 border-l border-border">
            <Text size="xs" className="text-muted-foreground">
              Dung lượng
            </Text>
            <Text size="xl" className="font-semibold text-primary">
              {thongKe
                ? formatDungLuong(thongKe.dungLuongDatabase + thongKe.dungLuongDuPhong)
                : '–'}
            </Text>
          </VStack>
        </HStack>

        <VStack space="sm">
          <TieuDe>Dữ liệu trên máy</TieuDe>
          <VStack className="rounded-xl bg-secondary px-4 py-2">
            {isLoading ? (
              <ActivityIndicator className="py-4" color={theme.PRIMARY} />
            ) : dsCoDuLieu.length ? (
              dsCoDuLieu.map((item) => (
                <Dong
                  key={item.bang}
                  nhan={NHAN_BANG[item.bang] ?? item.bang}
                  giaTri={item.soDong.toLocaleString('vi-VN')}
                />
              ))
            ) : (
              <Text size="sm" className="py-2 text-muted-foreground">
                Chưa có dữ liệu nào
              </Text>
            )}
            {!!thongKe && (
              <VStack className="mt-1 border-t border-border pt-1">
                <Dong nhan="Database" giaTri={formatDungLuong(thongKe.dungLuongDatabase)} />
                {thongKe.dungLuongDuPhong > 0 && (
                  <Dong
                    nhan="Bản dự phòng (trước lần khôi phục gần nhất)"
                    giaTri={formatDungLuong(thongKe.dungLuongDuPhong)}
                  />
                )}
              </VStack>
            )}
          </VStack>
          <Text size="xs" className="text-muted-foreground">
            Dữ liệu chỉ lưu trên máy này, không gửi lên máy chủ nào.
          </Text>
        </VStack>

        {soGiaoDichDauTu > 0 && (
          <VStack space="sm">
            <TieuDe>Xuất dữ liệu</TieuDe>
            <Pressable
              accessibilityRole="button"
              disabled={dangXuat}
              onPress={xuatCsv}
              className="flex-row items-center gap-3 rounded-xl bg-secondary px-4 py-3 active:opacity-70"
            >
              {dangXuat ? (
                <ActivityIndicator size="small" color={theme.PRIMARY} />
              ) : (
                <Ionicon name="document-text-outline" size={20} color={theme.PRIMARY} />
              )}
              <VStack className="flex-1">
                <Text size="sm" className="font-medium">
                  Xuất giao dịch đầu tư (CSV)
                </Text>
                <Text size="xs" className="text-muted-foreground">
                  {soGiaoDichDauTu.toLocaleString('vi-VN')} giao dịch vàng, bạc, tiền số · mở được
                  bằng Excel, Google Sheets
                </Text>
              </VStack>
              <Ionicon name="download-outline" size={18} color={theme.TEXT_TERNARY} />
            </Pressable>
          </VStack>
        )}

        <VStack space="sm">
          <TieuDe>Xoá dữ liệu</TieuDe>
          <Text size="sm" className="text-muted-foreground">
            Chọn nhóm dữ liệu cần xoá (công việc, BHXH, đầu tư...) hoặc xoá toàn bộ để đưa app về
            như mới cài. Luôn giữ giao diện, khoá vân tay và che nội dung. Cần xác thực vân tay hoặc
            mã PIN của máy.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate(SCREENS_NAME.BACKUP_RESTORE)}
            className="flex-row items-center gap-3 rounded-xl bg-secondary px-4 py-3 active:opacity-70"
          >
            <Ionicon
              name={canNhac ? 'cloud-offline-outline' : 'cloud-upload-outline'}
              size={20}
              color={canNhac ? theme.WARNING : theme.PRIMARY}
            />
            <VStack className="flex-1">
              <Text size="sm" className="font-medium">
                Sao lưu trước khi xoá
              </Text>
              <Text size="xs" className="text-muted-foreground">
                Sao lưu gần nhất: {moTaSaoLuu.toLowerCase()}
              </Text>
            </VStack>
            <Ionicon name="chevron-forward" size={18} color={theme.TEXT_TERNARY} />
          </Pressable>
          <Button
            variant="destructive"
            className="h-12"
            isDisabled={dangXoa || !thongKe}
            onPress={() => setMoXoa(true)}
          >
            {dangXoa ? (
              <ButtonSpinner color={theme.WHITE} />
            ) : (
              <Ionicon name="trash-outline" size={18} color={theme.WHITE} />
            )}
            <ButtonText>Xoá dữ liệu</ButtonText>
          </Button>
        </VStack>
      </VStack>
      {!!thongKe && (
        <DataGroupSheet
          isOpen={moXoa}
          onClose={() => setMoXoa(false)}
          tieuDe="Chọn dữ liệu cần xoá"
          thongKe={thongKe}
          dsNhomChoChon={DS_NHOM_DU_LIEU}
          nguyHiem
          moTaToanBo="Đưa app về như mới cài. Vẫn giữ giao diện, khoá vân tay và che nội dung"
          nhanNut={(soNhom, chonHet) =>
            !soNhom
              ? 'Chọn dữ liệu cần xoá'
              : chonHet
              ? 'Xoá toàn bộ dữ liệu'
              : `Xoá ${soNhom} mục đã chọn`
          }
          // Nhóm đang ẩn không có dữ liệu => chọn hết nhóm đang hiện = xoá toàn bộ
          onXacNhan={(dsNhom, chonHet) => onXoa(chonHet ? DS_NHOM_DU_LIEU : dsNhom)}
        />
      )}
    </ScrollView>
  );
}
