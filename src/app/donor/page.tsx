'use client';
import { useState, useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { TrendingUp, Heart, PlusCircle, Wallet } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const DONATION_TARGET = 10000;

function DonorDashboard() {
  const { user } = useAuth();
  const { addTransaction, transactions, getWalletById, wallets } = useTransactions();
  const { toast } = useToast();
  const [donationAmount, setDonationAmount] = useState('');

  const treasury = useMemo(() => wallets.find(w => w.role === 'Admin'), [wallets]);
  const currentUserWallet = useMemo(() => user ? getWalletById(user.id) : null, [user, getWalletById]);
  const currentUserBalance = currentUserWallet?.balance ?? 0;

  const userTransactions = useMemo(() => {
    if (!user) return [];
    return transactions.filter(tx => tx.fromId === user.id && tx.type === 'Donation');
  }, [transactions, user]);

  const totalDonated = useMemo(() => {
    return userTransactions.reduce((acc, tx) => acc + tx.amount, 0);
  }, [userTransactions]);


  const handleDonate = () => {
    const amount = parseFloat(donationAmount);
    if (!user || !treasury || !currentUserWallet) return;
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid donation amount.',
        variant: 'destructive',
      });
      return;
    }
    if (currentUserBalance < amount) {
       toast({
        title: 'Insufficient Funds',
        description: 'You do not have enough balance to make this donation.',
        variant: 'destructive',
      });
      return;
    }

    addTransaction({
      fromId: currentUserWallet.id,
      toId: treasury.id,
      amount,
      type: 'Donation',
      category: 'Donation'
    });
    
     toast({
      title: 'Donation Successful!',
      description: `Thank you for donating ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)} to ${treasury.name}.`,
    });
    
    setDonationAmount('');
  };
  
  const handleAddFunds = () => {
    if (!user || !currentUserWallet) return;

    const amountToAdd = DONATION_TARGET - currentUserBalance;
    if (amountToAdd <= 0) {
       toast({
        title: 'No Funds Needed',
        description: 'Your balance is already at or above the target.',
      });
      return;
    }

    addTransaction({
      fromId: 'system', // Special ID for system transactions
      toId: user.id,
      amount: amountToAdd,
      type: 'Dummy Refill'
    });
    
     toast({
      title: 'Funds Added',
      description: `Your balance has been topped up to ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(DONATION_TARGET)}.`,
    });
  }

  const getWalletName = (walletId: string) => {
    if (walletId === 'system') return 'System';
    return getWalletById(walletId)?.name || 'Unknown';
  }


  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Impact Dashboard" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
           <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Your Wallet</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(currentUserBalance)}
              </div>
               <p className="text-xs text-muted-foreground">
                Available to donate
              </p>
            </CardContent>
            <CardFooter>
                 <Button onClick={handleAddFunds} variant="outline" className="w-full" disabled={currentUserBalance >= DONATION_TARGET}>
                    <PlusCircle className="mr-2 h-4 w-4"/> Add Dummy Funds
                 </Button>
            </CardFooter>
          </Card>
          <Card className="bg-card/60 backdrop-blur-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Heart className="text-primary"/> Make a Difference</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Enter donation amount"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  className="bg-background/50 h-12 text-lg"
                />
                <Button onClick={handleDonate} className="h-12 text-lg" disabled={!donationAmount}>Donate</Button>
              </div>
            </CardContent>
            <CardFooter>
                 <p className="text-xs text-muted-foreground">
                    Your donation will be sent to the {treasury?.name || 'ReliefChain Treasury'} for distribution.
                </p>
            </CardFooter>
          </Card>
        </div>
         <Card className="bg-card/60 backdrop-blur-sm mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp /> Your Contribution History</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {transactions.filter(tx => tx.fromId === user?.id || tx.toId === user?.id).slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{tx.type} to {getWalletName(tx.toId)}</p>
                      <p className="text-sm text-muted-foreground">{new Date(tx.date).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <p className={`font-bold ${tx.toId === user?.id ? 'text-green-400' : 'text-red-400'}`}>
                         {tx.toId === user?.id ? '+' : '-'}
                         {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(tx.amount)}
                       </p>
                       <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                  </div>
                ))}
                {transactions.filter(tx => tx.fromId === user?.id || tx.toId === user?.id).length === 0 && <p className="text-muted-foreground text-center py-4">You haven't made any transactions yet.</p>}
             </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default withAuth(DonorDashboard, ['Donor']);
