'use client';
import { useState, useMemo } from 'react';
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

const spendingCategories: TransactionCategory[] = ['Food', 'Medical', 'Shelter', 'Transport', 'Other'];

function BeneficiaryDashboard() {
  const { user } = useAuth();
  const { addTransaction, users, wallets } = useTransactions();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [category, setCategory] = useState<TransactionCategory | ''>('');

  const reliefPartners = useMemo(() => {
    // A relief partner can be a user with the 'Relief Partner' role, or a pre-defined wallet
    const partnerUsers = users.filter(u => u.role === 'Relief Partner');
    const partnerWallets = wallets.filter(w => w.type === 'Relief Partner');
    
    const combined = [
      ...partnerUsers.map(u => ({ id: u.id, name: u.name })),
      ...partnerWallets.map(w => ({ id: w.id, name: w.name })),
    ];
    // Remove duplicates
    return combined.filter((item, index, self) =>
        index === self.findIndex((t) => (t.id === item.id))
    );
  }, [users, wallets]);
  
  const currentUserData = useMemo(() => users.find(u => u.id === user?.id), [users, user]);
  const currentUserBalance = currentUserData?.balance ?? 0;

  const handleSpend = () => {
    const spendAmount = parseFloat(amount);
    const partner = reliefPartners.find(p => p.id === partnerId);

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
      from: user.name,
      fromId: user.id,
      to: partner.name,
      toId: partner.id,
      amount: spendAmount,
      type: 'Spend',
      category: category as TransactionCategory,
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
