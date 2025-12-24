import DashboardLayout from '@/components/layout/DashboardLayout';
import WalletBalanceCard from '@/components/dashboard/WalletBalanceCard';
import TransactionSimulation from '@/components/dashboard/TransactionSimulation';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import { wallets } from '@/lib/data';

export default function Home() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {wallets.map(wallet => (
            <WalletBalanceCard key={wallet.id} wallet={wallet} />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <RecentTransactions />
          </div>
          <div className="lg:col-span-2">
            <TransactionSimulation />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
