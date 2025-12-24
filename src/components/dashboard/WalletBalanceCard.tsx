import type { Wallet } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet as WalletIcon, Building, User } from 'lucide-react';

const ICONS = {
  Admin: <WalletIcon className="h-5 w-5 text-muted-foreground" />,
  Organization: <Building className="h-5 w-5 text-muted-foreground" />,
  Beneficiary: <User className="h-5 w-5 text-muted-foreground" />,
};

export default function WalletBalanceCard({ wallet }: { wallet: Wallet }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{wallet.name}</CardTitle>
        {ICONS[wallet.type]}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(wallet.balance)}{' '}
          <span className="text-sm text-muted-foreground">USDC</span>
        </div>
        <p className="text-xs text-muted-foreground">{wallet.type} Wallet</p>
      </CardContent>
    </Card>
  );
}
