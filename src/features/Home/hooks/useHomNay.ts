import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

/**
 * @hook
 * @description Thời điểm hiện tại cho lời chào, giờ phút, ngày dương/âm: cập nhật đúng đầu mỗi phút
 * khi màn đang focus và app đang mở; quay lại màn / app quay lại từ nền thì cập nhật ngay. Rời màn
 * hoặc app vào nền thì dừng hẹn giờ
 */
export default function useHomNay() {
  const [homNay, setHomNay] = useState(() => new Date());

  useFocusEffect(
    useCallback(() => {
      let hen: ReturnType<typeof setTimeout> | undefined;
      const dung = () => {
        if (hen) clearTimeout(hen);
        hen = undefined;
      };
      // Cập nhật rồi hẹn lần tới vào đầu phút kế tiếp
      const chay = () => {
        dung();
        const bayGio = new Date();
        setHomNay(bayGio);
        hen = setTimeout(chay, 60_000 - (bayGio.getSeconds() * 1000 + bayGio.getMilliseconds()));
      };

      chay();
      const sub = AppState.addEventListener('change', (trangThai) => {
        if (trangThai === 'active') chay();
        else dung();
      });
      return () => {
        dung();
        sub.remove();
      };
    }, [])
  );

  return homNay;
}
