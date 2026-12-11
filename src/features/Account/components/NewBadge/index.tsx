import { Text } from 'src/components/ui/text';

/**
 * @component
 * @description Nhãn "Mới" nhỏ (có bản mới chưa xem ghi chú)
 */
export default function NewBadge() {
  return (
    <Text
      size="xs"
      className="rounded-full bg-primary px-2 py-0.5 font-semibold text-primary-foreground"
    >
      Mới
    </Text>
  );
}
