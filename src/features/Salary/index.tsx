import { ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Heading } from 'src/components/ui/heading';
import { VStack } from 'src/components/ui/vstack';
import IncomeCard from './components/IncomeCard';
import PensionCard from './components/PensionCard';
import SalaryCalculatorCard from './components/SalaryCalculatorCard';
import SocialInsuranceCard from './components/SocialInsuranceCard';
import CareerCard from './components/CareerCard';

/**
 * @screen
 * @description Tab Lương: danh sách card, mỗi card mở 1 màn hình quản lý.
 * Thêm card mới: tạo component dùng SalaryTabCard rồi đặt vào VStack bên dưới
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function Salary() {
  return (
    <SafeAreaViewCustom>
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <Heading size="2xl" className="mb-6">
          Lương
        </Heading>

        <VStack space="md">
          <CareerCard />
          <IncomeCard />
          <SocialInsuranceCard />
          <PensionCard />
          <SalaryCalculatorCard />
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
