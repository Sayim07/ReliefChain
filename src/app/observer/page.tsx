'use client';
import withAuth from '@/components/auth/withAuth';
import { Header } from '@/components/layout/Header';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTransactions } from '@/context/TransactionContext';

function ObserverDashboard() {
  const { transactions, getWalletById } = useTransactions();
  
  const getWalletName = (walletId: string) => {
    if (walletId === 'system') return 'System';
    return getWalletById(walletId)?.name || 'Unknown Wallet';
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Public Financial Ticker" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <Card className="bg-card/60 backdrop-blur-sm animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </div>
              Live Relief Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id} className="animate-slide-in-down">
                    <TableCell>
                      {new Date(tx.date).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>{getWalletName(tx.fromId)}</TableCell>
                    <TableCell>{getWalletName(tx.toId)}</TableCell>
                    <TableCell>
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(tx.amount)}
                    </TableCell>
                    <TableCell>
                       <Badge variant="secondary">{tx.type}</Badge>
                    </TableCell>
                    <TableCell>
                      {tx.category && <Badge
                        variant="outline"
                        className="border-primary/50 text-primary bg-primary/10"
                      >
                        {tx.category}
                      </Badge>}
                    </TableCell>
                  </TableRow>
                ))}
                 {transactions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No transactions recorded yet.
                      </TableCell>
                    </TableRow>
                  )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default withAuth(ObserverDashboard, ['Public Observer', 'Admin']);
