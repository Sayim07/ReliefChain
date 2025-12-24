'use client';
import { useState } from 'react';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Wallet, ShoppingCart, Grip, Send } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TransactionCategory } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const spendingCategories: TransactionCategory[] = ['Food', 'Medical', 'Shelter'];

function BeneficiaryDashboard() {
  const { user } = useAuth();
  const { addTransaction, wallets } = useTransactions();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [partner, setPartner] = useState('');
  const [category, setCategory] = useState<TransactionCategory | ''>('');

  const reliefPartners = wallets.filter(w => w.type === 'Relief Partner');
  
  // This is a temporary fix to get the latest balance after a state update
  // In a real app, this would be handled by a proper state management library
  const storedUser = typeof window !== 'undefined' ? localStorage.getItem('reliefchain-user') : null;
  const currentUserBalance = storedUser ? JSON.parse(storedUser).balance : user?.balance;


  const handleSpend = () => {
    const spendAmount = parseFloat(amount);
    if (!user) return;
    if (isNaN(spendAmount) || spendAmount <= 0 || !partner || !category) {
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
      from: user.name,
      to: partner,
      amount: spendAmount,
      type: 'Spend',
      category: category as TransactionCategory,
    });
    
    // Force a reload to reflect the new balance.
    setTimeout(() => window.location.reload(), 1500);

    setAmount('');
    setPartner('');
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
                }).format(currentUserBalance ?? 0)}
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
               <Select value={partner} onValueChange={setPartner}>
                  <SelectTrigger className="bg-background/50">
                    <SelectValue placeholder="Select Relief Partner" />
                  </SelectTrigger>
                  <SelectContent>
                    {reliefPartners.map(p => (
                      <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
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
                 <Button onClick={handleSpend} className="flex items-center gap-2">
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
