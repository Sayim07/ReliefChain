'use client';
import { useState, useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { DollarSign, BarChart, ShieldCheck, TrendingUp, Heart } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

function DonorDashboard() {
  const { user } = useAuth();
  const { addTransaction, transactions, getWalletByName, users } = useTransactions();
  const { toast } = useToast();
  const [donationAmount, setDonationAmount] = useState('');

  const treasury = getWalletByName('ReliefChain Treasury');
  const currentUserData = users.find(u => u.id === user?.id);
  const currentUserBalance = currentUserData?.balance ?? 0;

  const userTransactions = useMemo(() => {
    if (!user) return [];
    return transactions.filter(tx => tx.fromId === user.id && tx.type === 'Donation');
  }, [transactions, user]);

  const totalDonated = useMemo(() => {
    return userTransactions.reduce((acc, tx) => acc + tx.amount, 0);
  }, [userTransactions]);


  const handleDonate = () => {
    const amount = parseFloat(donationAmount);
    if (!user || !treasury) return;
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
      from: user.name,
      fromId: user.id,
      to: treasury.name,
      toId: treasury.id,
      amount,
      type: 'Donation',
      category: 'Donation'
    });
    
    setDonationAmount('');
  };


  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Impact Dashboard" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-card/60 backdrop-blur-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Heart className="text-primary"/> Make a Difference</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="text-sm text-muted-foreground">
                Your current balance is <span className="font-bold text-foreground">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(currentUserBalance)}</span>.
                These are simulated funds for demonstration purposes.
              </div>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Enter donation amount"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  className="bg-background/50 h-12 text-lg"
                />
                <Button onClick={handleDonate} className="h-12 text-lg">Donate</Button>
              </div>
            </CardContent>
            <CardFooter>
                 <p className="text-xs text-muted-foreground">
                    Your donation will be sent to the ReliefChain Treasury for distribution.
                </p>
            </CardFooter>
          </Card>
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Your Total Contributions</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalDonated)}
              </div>
              <p className="text-xs text-muted-foreground">
                + {userTransactions.length} donations made
              </p>
            </CardContent>
          </Card>
        </div>
         <Card className="bg-card/60 backdrop-blur-sm mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp /> Your Recent Donations</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
                {userTransactions.slice(0, 5).map(tx => (
                  <div key={tx.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">Donation to {tx.to}</p>
                      <p className="text-sm text-muted-foreground">{new Date(tx.date).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <p className="font-bold text-green-400">
                         {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(tx.amount)}
                       </p>
                       <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                  </div>
                ))}
                {userTransactions.length === 0 && <p className="text-muted-foreground text-center py-4">You haven't made any donations yet.</p>}
             </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default withAuth(DonorDashboard, ['Donor']);
