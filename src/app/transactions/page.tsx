import DashboardLayout from '@/components/layout/DashboardLayout';
import TransactionHistoryTable from '@/components/transactions/TransactionHistoryTable';
import { transactions } from '@/lib/data';

export default function TransactionsPage() {
  return (
    <DashboardLayout>
      <TransactionHistoryTable transactions={transactions} />
    </DashboardLayout>
  );
}
