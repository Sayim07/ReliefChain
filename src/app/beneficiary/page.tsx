'use client';
import { useState, useMemo } from 'react';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Wallet, ShoppingCart, Send } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TransactionCategory } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const spendingCategories: TransactionCategory[] = ['Food', 'Medical', 'Shelter', 'Transport', 'Other'];

function BeneficiaryDashboard() {
  const { user } = useAuth();
  const { addTransaction, wallets, getWalletById } = useTransactions();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [category, setCategory] = useState<TransactionCategory | ''>('');

  const reliefPartners = useMemo(() => {
    return wallets.filter(w => w.role === 'Relief Partner');
  }, [wallets]);
  
  const currentUserWallet = useMemo(() => user ? getWalletById(user.id) : null, [user, getWalletById]);
  const currentUserBalance = currentUserWallet?.balance ?? 0;

  const handleSpend = () => {
    const spendAmount = parseFloat(amount);
    const partner = getWalletById(partnerId);

    if (!user || !partner) return;
    if (isNaN(spendAmount) || spendAmount <= 0 || !partnerId || !category) {
      toast({
        variant: 'destructive',
        title: 'Invalid Input',
        description: 'Please fill out all fields to make a payment.',
      });
      return;
    }
    if (currentUserBalance < spendAmount) {
       toast({
        variant: 'destructive',
        title: 'Insufficient Funds',
        description: 'You do not have enough balance to make this payment.',
      });
      return;
    }

    addTransaction({
      fromId: user.id,
      toId: partner.id,
      amount: spendAmount,
      type: 'Relief Payment',
      category: category as TransactionCategory,
    });
    
    toast({
      title: 'Payment Successful',
      description: `You sent ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(spendAmount)} to ${partner.name}.`
    });
    
    setAmount('');
    setPartnerId('');
    setCategory('');
  };


  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Relief Account" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Relief</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                 {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                }).format(currentUserBalance)}
              </div>
              <p className="text-xs text-muted-foreground">
                ReliefUSD Balance
              </p>
            </CardContent>
          </Card>
          <Card className="lg:col-span-2 bg-card/60 backdrop-blur-sm">
             <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShoppingCart /> Spend Relief Funds</CardTitle>
             </CardHeader>
             <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <Input 
                 type="number" 
                 placeholder="Amount"
                 value={amount}
                 onChange={e => setAmount(e.target.value)}
                 className="bg-background/50"
                />
               <Select value={partnerId} onValueChange={setPartnerId}>
                  <SelectTrigger className="bg-background/50">
                    <SelectValue placeholder="Select Relief Partner" />
                  </SelectTrigger>
                  <SelectContent>
                    {reliefPartners.map(p => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                 <Select value={category} onValueChange={(v) => setCategory(v as TransactionCategory)}>
                  <SelectTrigger className="bg-background/50">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {spendingCategories.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                 <Button onClick={handleSpend} className="flex items-center gap-2" disabled={!partnerId || !category || !amount}>
                    <Send /> Pay with ReliefUSD
                 </Button>
             </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default withAuth(BeneficiaryDashboard, ['Beneficiary']);
