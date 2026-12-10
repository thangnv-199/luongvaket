import { Fragment } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionContentText,
  AccordionHeader,
  AccordionIcon,
  AccordionItem,
  AccordionTitleText,
  AccordionTrigger,
} from 'src/components/ui/accordion';
import { Divider } from 'src/components/ui/divider';
import { ChevronDownIcon } from 'src/components/ui/icon';
import { Pressable } from 'src/components/ui/pressable';
import { Text } from 'src/components/ui/text';
import { VStack } from 'src/components/ui/vstack';
import { useAppNavigation } from 'src/configs/navigation';
import { ILienKetTroGiup, INhomCauHoi } from '../../services';

export interface IFaqGroupProps {
  nhom: INhomCauHoi;
}

/**
 * @component
 * @description 1 nhóm câu hỏi thường gặp: tiêu đề + accordion (mở nhiều câu cùng lúc). Câu trả lời
 * có liên kết => nút mở màn liên quan
 */
export default function FaqGroup({ nhom }: IFaqGroupProps) {
  const navigation = useAppNavigation();

  const moLienKet = ({ manHinh, params }: ILienKetTroGiup) =>
    // Liên kết đã ràng buộc đúng cặp màn hình + params ở ILienKetTroGiup
    (navigation.navigate as (manHinh: string, params?: object) => void)(manHinh, params);

  return (
    <VStack space="sm">
      <Text className="font-medium text-muted-foreground">{nhom.tieuDe}</Text>
      <Accordion type="multiple" className="rounded-xl bg-secondary px-4">
        {nhom.dsCauHoi.map((item, index) => (
          <Fragment key={item.id}>
            {index > 0 && <Divider className="opacity-50" />}
            <AccordionItem value={item.id}>
              <AccordionHeader>
                <AccordionTrigger>
                  <AccordionTitleText className="text-base">{item.cauHoi}</AccordionTitleText>
                  <AccordionIcon as={ChevronDownIcon} />
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>
                <AccordionContentText className="leading-6 text-muted-foreground">
                  {item.traLoi}
                </AccordionContentText>
                {!!item.lienKet && (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => moLienKet(item.lienKet!)}
                    className="mt-2 self-start py-1 active:opacity-60"
                  >
                    <Text size="sm" className="font-medium text-primary">
                      {item.lienKet.nhan} ›
                    </Text>
                  </Pressable>
                )}
              </AccordionContent>
            </AccordionItem>
          </Fragment>
        ))}
      </Accordion>
    </VStack>
  );
}
