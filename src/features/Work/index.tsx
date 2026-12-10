import { ScrollView } from 'react-native';
import SafeAreaViewCustom from 'src/components/SafeAreaViewCustom';
import { Heading } from 'src/components/ui/heading';
import { VStack } from 'src/components/ui/vstack';
import IncomeCard from './components/IncomeCard';
import InsuranceCheckCard from './components/InsuranceCheckCard';
import PensionCard from './components/PensionCard';
import SalaryCalculatorCard from './components/SalaryCalculatorCard';
import SocialInsuranceCard from './components/SocialInsuranceCard';
import WorkplaceCard from './components/WorkplaceCard';

/**
 * @screen
 * @description Tab Công việc: danh sách card, mỗi card mở 1 màn hình quản lý.
 * Thêm card mới: tạo component dùng WorkCard rồi đặt vào VStack bên dưới
 * @author thangnv
 * @createdAt 09/12/2026
 */
export default function Work() {
  return (
    <SafeAreaViewCustom>
      <ScrollView contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false}>
        <Heading size="2xl" className="mb-6">
          Công việc
        </Heading>

        <VStack space="md">
          <WorkplaceCard />
          <IncomeCard />
          <SocialInsuranceCard />
          <InsuranceCheckCard />
          <PensionCard />
          <SalaryCalculatorCard />
        </VStack>
      </ScrollView>
    </SafeAreaViewCustom>
  );
}
