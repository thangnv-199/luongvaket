import { HStack } from 'src/components/ui/hstack';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';

interface ISegmentTabsProps<T extends string> {
  tabs: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}

/**
 * @component
 * @description Thanh chuyển tab dạng phân đoạn (segmented control) trong 1 màn hình
 */
export default function SegmentTabs<T extends string>({
  tabs,
  value,
  onChange,
}: ISegmentTabsProps<T>) {
  return (
    <HStack className="rounded-xl bg-secondary p-1" accessibilityRole="tablist">
      {tabs.map((tab) => {
        const chon = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: chon }}
            onPress={() => onChange(tab.key)}
            className={`flex-1 items-center rounded-lg py-2 ${chon ? 'bg-background' : ''}`}
          >
            <Text
              size="sm"
              className={chon ? 'font-semibold text-foreground' : 'text-muted-foreground'}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </HStack>
  );
}
