'use client';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { CircleDollarSign, Wallet, Send, UserCheck } from 'lucide-react';
import { Header } from '@/components/layout/Header';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Wallet as WalletType } from '@/lib/types';


function AdminDashboard() {
  const { wallets, transactions, loading, addTransaction, getWalletById } = useTransactions();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [beneficiaryId, setBeneficiaryId] = useState('');

  const beneficiaries = useMemo(() => wallets.filter(w => w.role === 'Beneficiary'), [wallets]);
  const reliefPartners = useMemo(() => wallets.filter(w => w.role === 'Relief Partner'), [wallets]);
  const treasury = useMemo(() => wallets.find(w => w.role === 'Admin'), [wallets]);

  const handleDistribution = () => {
    const distributionAmount = parseFloat(amount);
    const beneficiary = getWalletById(beneficiaryId);

    if (!treasury) {
      toast({ variant: 'destructive', title: 'System Error', description: 'Treasury wallet not found.' });
      return;
    }
    if (isNaN(distributionAmount) || distributionAmount <= 0 || !beneficiary) {
      toast({ variant: 'destructive', title: 'Invalid Input', description: 'Please select a beneficiary and enter a valid amount.' });
      return;
    }
    if (treasury.balance < distributionAmount) {
       toast({ variant: 'destructive', title: 'Insufficient Funds', description: 'Treasury balance is too low to distribute this amount.' });
      return;
    }

    addTransaction({
      fromId: treasury.id,
      toId: beneficiary.id,
      amount: distributionAmount,
      type: 'Distribution',
      category: 'Relief'
    });
    
    toast({
      title: 'Funds Distributed',
      description: `${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(distributionAmount)} sent to ${beneficiary.name}.`
    });

    setAmount('');
    setBeneficiaryId('');
  };


  if (loading) {
    return (
       <div className="flex flex-col min-h-screen">
        <Header pageTitle="Mission Control" />
        <main className="flex-1 p-4 sm:p-6 bg-transparent">
           <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Card className="bg-card/60 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Treasury Balance</CardTitle>
                      <Wallet className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <Skeleton className="h-8 w-3/4" />
                      <Skeleton className="h-4 w-1/2 mt-2" />
                  </CardContent>
              </Card>
               <Card className="bg-card/60 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Verified Relief Partners</CardTitle>
                      <UserCheck className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                      <Skeleton className="h-8 w-1/2" />
                      <Skeleton className="h-4 w-3/4 mt-2" />
                  </CardContent>
              </Card>
              <Card className="bg-card/60 backdrop-blur-sm lg:col-span-2">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Distribute Relief Funds</CardTitle>
                      <CircleDollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                     <Skeleton className="h-10 w-full" />
                     <Skeleton className="h-10 w-full mt-2" />
                  </CardContent>
              </Card>
           </div>
            <Card className="bg-card/60 backdrop-blur-sm mt-6">
                <CardHeader>
                    <CardTitle>Global Transaction Ledger</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <Skeleton key={i} className="h-10 w-full" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </main>
      </div>
    )
  }

  const getWalletName = (walletId: string) => getWalletById(walletId)?.name || 'Unknown';

  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Mission Control" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Treasury Balance
              </CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                 {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                }).format(treasury?.balance ?? 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Total funds available to distribute
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Verified Relief Partners
              </CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reliefPartners.length} Partners</div>
              <p className="text-xs text-muted-foreground">
                Are currently active
              </p>
            </CardContent>
          </Card>
           <Card className="bg-card/60 backdrop-blur-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CircleDollarSign /> Distribute Relief Funds
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <Select value={beneficiaryId} onValueChange={setBeneficiaryId}>
                  <SelectTrigger className="bg-background/50 md:col-span-1">
                    <SelectValue placeholder="Select Beneficiary" />
                  </SelectTrigger>
                  <SelectContent>
                    {beneficiaries.map(b => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input 
                 type="number" 
                 placeholder="Amount"
                 value={amount}
                 onChange={e => setAmount(e.target.value)}
                 className="bg-background/50 md:col-span-1"
                />
                 <Button onClick={handleDistribution} className="flex items-center gap-2 md:col-span-1" disabled={!beneficiaryId || !amount}>
                    <Send /> Send Funds
                 </Button>
            </CardContent>
          </Card>
        </div>
        <Card className="bg-card/60 backdrop-blur-sm mt-6">
          <CardHeader>
            <CardTitle>Global Transaction Ledger</CardTitle>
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
                {transactions.slice(0,10).map((tx) => (
                  <TableRow key={tx.id}>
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
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export default withAuth(AdminDashboard, ['Admin']);
