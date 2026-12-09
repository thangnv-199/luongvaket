import { Skeleton } from 'src/components/ui/skeleton';
import { VStack } from 'src/components/ui/vstack';

/**
 * @component
 * @description Skeleton khi tải danh sách lần đầu
 */
export default function ExampleListLoading() {
  return (
    <VStack space="md">
      {Array.from({ length: 6 }).map((_, index) => (
        <Skeleton key={index} variant="rounded" className="h-[72px] rounded-xl" />
      ))}
    </VStack>
  );
}
