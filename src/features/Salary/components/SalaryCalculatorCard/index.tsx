import { useAppNavigation } from 'src/configs/navigation';
import { SCREENS_NAME } from 'src/constants';
import SalaryTabCard from '../SalaryTabCard';

/**
 * @component
 * @description Card "Tính lương Gross ↔ Net" ở tab Lương, mở máy tính lương
 */
export default function SalaryCalculatorCard() {
  const navigation = useAppNavigation();

  return (
    <SalaryTabCard
      icon="calculator-outline"
      title="Tính lương Gross ↔ Net"
      onPress={() => navigation.navigate(SCREENS_NAME.SALARY_CALCULATOR)}
    >
      Quy đổi lương, xem bảo hiểm và thuế TNCN phải nộp
    </SalaryTabCard>
  );
}
