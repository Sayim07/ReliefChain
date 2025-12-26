'use client';
import { useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Scan, History, Banknote } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

function ReliefPartnerDashboard() {
  const { user } = useAuth();
  const { wallets, transactions, addTransaction, getWalletByName } = useTransactions();
  const { toast } = useToast();

  const partnerWallet = useMemo(() => {
    // Find the wallet that corresponds to the logged-in user's ID
    return user ? wallets.find(w => w.id === user.id) : undefined;
  }, [user, wallets]);

  const partnerTransactions = useMemo(() => {
    if (!partnerWallet) return [];
    return transactions.filter(tx => tx.toId === partnerWallet.id && tx.type === 'Spend');
  }, [transactions, partnerWallet]);

  const handleRedeem = () => {
    if (!user || !partnerWallet || partnerWallet.balance <= 0) {
       toast({
        variant: 'destructive',
        title: 'Redemption Failed',
        description: 'No funds available to redeem.',
      });
      return;
    }

    const treasury = getWalletByName('ReliefChain Treasury');
    if (!treasury) {
       toast({
        variant: 'destructive',
        title: 'System Error',
        description: 'Treasury wallet not found.',
      });
      return;
    }

    addTransaction({
      from: user.name,
      fromId: partnerWallet.id,
      to: treasury.name,
      toId: treasury.id,
      amount: partnerWallet.balance,
      type: 'Redemption',
    });

    toast({
      title: 'Funds Redeemed',
      description: `Your balance of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(partnerWallet.balance)} has been sent for processing.`,
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Relief Partner Terminal" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Redeemable Balance</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                 {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                }).format(partnerWallet?.balance ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Available to withdraw
              </p>
            </CardContent>
             <CardFooter>
              <Button onClick={handleRedeem} className="w-full" disabled={!partnerWallet || partnerWallet.balance <= 0}>
                Redeem All Funds
              </Button>
            </CardFooter>
          </Card>
          <Card className="bg-card/60 backdrop-blur-sm lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Live Incoming Payments</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {partnerTransactions.slice(0, 5).map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>
                        {new Date(tx.date).toLocaleTimeString()}
                      </TableCell>
                      <TableCell>{tx.from}</TableCell>
                      <TableCell>
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'USD',
                        }).format(tx.amount)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{tx.category}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                   {partnerTransactions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center">No payments received yet.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default withAuth(ReliefPartnerDashboard, ['Relief Partner']);
