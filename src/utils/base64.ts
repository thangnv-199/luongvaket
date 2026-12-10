const KY_TU = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const VI_TRI = new Map([...KY_TU].map((kyTu, index) => [kyTu, index]));

/** Uint8Array => base64 (chuẩn, có "=") */
export const bytesSangBase64 = (bytes: Uint8Array) => {
  let ketQua = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b = 0, c = 0] = [bytes[i], bytes[i + 1], bytes[i + 2]];
    const so = (a << 16) | (b << 8) | c;
    ketQua +=
      KY_TU[(so >> 18) & 63] +
      KY_TU[(so >> 12) & 63] +
      (i + 1 < bytes.length ? KY_TU[(so >> 6) & 63] : '=') +
      (i + 2 < bytes.length ? KY_TU[so & 63] : '=');
  }
  return ketQua;
};

/** base64 => Uint8Array. Ký tự không hợp lệ => lỗi */
export const base64SangBytes = (chuoi: string) => {
  const sach = chuoi.replace(/=+$/, '');
  const bytes = new Uint8Array(Math.floor((sach.length * 3) / 4));
  let viTriGhi = 0;
  for (let i = 0; i < sach.length; i += 4) {
    let so = 0;
    for (let j = 0; j < 4; j++) {
      const kyTu = sach[i + j];
      const giaTri = kyTu === undefined ? 0 : VI_TRI.get(kyTu);
      if (giaTri === undefined) throw new Error('Chuỗi base64 không hợp lệ');
      so = (so << 6) | giaTri;
    }
    const ba = [(so >> 16) & 255, (so >> 8) & 255, so & 255];
    for (let j = 0; j < 3 && viTriGhi < bytes.length; j++) bytes[viTriGhi++] = ba[j];
  }
  return bytes;
};
