import * as FS from '@dr.pogodin/react-native-fs';
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  saveDocuments,
  types,
} from '@react-native-documents/picker';
import { chayKhongTuKhoa } from 'src/features/AppLock/services';

/** Người dùng huỷ hộp thoại chọn/lưu file của hệ thống */
export const laHuyChonFile = (error: unknown) =>
  isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED;

/**
 * Ghi nội dung ra file tạm rồi mở hộp thoại lưu file của hệ thống (Files, iCloud Drive, Google
 * Drive...), không tự khoá app khi quay về. Trả tên file đã lưu, huỷ => null. Luôn xoá file tạm
 */
export const luuFileQuaHeThong = async (
  noiDung: string,
  tenFile: string,
  mimeType: string
): Promise<string | null> => {
  const duongDan = `${FS.CachesDirectoryPath}/${tenFile}`;
  await FS.writeFile(duongDan, noiDung, 'utf8');

  try {
    const [ketQua] = await chayKhongTuKhoa(() =>
      saveDocuments({
        sourceUris: [encodeURI(`file://${duongDan}`)],
        mimeType,
        fileName: tenFile,
        copy: true,
      })
    );
    if (ketQua.error) throw new Error(ketQua.error);
    return ketQua.name ?? tenFile;
  } catch (error) {
    if (laHuyChonFile(error)) return null;
    throw error;
  } finally {
    await FS.unlink(duongDan).catch(() => undefined);
  }
};

/**
 * Mở hộp thoại chọn file của hệ thống (không tự khoá app khi quay về), chép vào thư mục tạm rồi đọc
 * nội dung dạng text UTF-8. Huỷ => null. Luôn xoá bản chép tạm
 */
export const chonVaDocFile = async (): Promise<{ tenFile: string; noiDung: string } | null> => {
  let file;
  try {
    [file] = await chayKhongTuKhoa(() => pick({ type: [types.allFiles] }));
  } catch (error) {
    if (laHuyChonFile(error)) return null;
    throw error;
  }

  const tenFile = file.name ?? 'file';
  const [banSao] = await keepLocalCopy({
    files: [{ uri: file.uri, fileName: tenFile }],
    destination: 'cachesDirectory',
  });
  if (banSao.status !== 'success') throw new Error(banSao.copyError);
  const duongDan = decodeURIComponent(banSao.localUri.replace(/^file:\/\//, ''));
  try {
    return { tenFile, noiDung: await FS.readFile(duongDan, 'utf8') };
  } finally {
    await FS.unlink(duongDan).catch(() => undefined);
  }
};
