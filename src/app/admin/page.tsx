'use client';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { CheckCircle, PackageCheck, CircleDollarSign, List, Wallet, Send } from 'lucide-react';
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

function AdminDashboard() {
  const { wallets, users, transactions, loading, addTransaction } = useTransactions();
  const { toast } = useToast();
  
  const [amount, setAmount] = useState('');
  const [beneficiaryId, setBeneficiaryId] = useState('');

  const beneficiaries = useMemo(() => users.filter(u => u.role === 'Beneficiary'), [users]);
  const reliefPartners = useMemo(() => users.filter(u => u.role === 'Relief Partner'), [users]);

  const handleDistribution = () => {
    const distributionAmount = parseFloat(amount);
    const treasury = wallets.find(w => w.type === 'Treasury');
    const beneficiary = users.find(u => u.id === beneficiaryId);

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
      from: treasury.name,
      fromId: treasury.id,
      to: beneficiary.name,
      toId: beneficiary.id,
      amount: distributionAmount,
      type: 'Distribution',
      category: 'Relief'
    });

    setAmount('');
    setBeneficiaryId('');
  };


  if (loading) {
    return (
       <div className="flex flex-col min-h-screen">
        <Header pageTitle="Admin Command Center" />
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
                      <CardTitle className="text-sm font-medium">Approve Relief Partners</CardTitle>
                      <PackageCheck className="h-4 w-4 text-muted-foreground" />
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
                    <CardTitle>Full Transaction Ledger</CardTitle>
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

  const treasury = wallets.find(w => w.type === 'Treasury');

  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Admin Command Center" />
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
                Active Relief Partners
              </CardTitle>
              <PackageCheck className="h-4 w-4 text-muted-foreground" />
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
                 <Button onClick={handleDistribution} className="flex items-center gap-2 md:col-span-1">
                    <Send /> Send Funds
                 </Button>
            </CardContent>
          </Card>
        </div>
        <Card className="bg-card/60 backdrop-blur-sm mt-6">
          <CardHeader>
            <CardTitle>Full Transaction Ledger</CardTitle>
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
                    <TableCell>{tx.from}</TableCell>
                    <TableCell>{tx.to}</TableCell>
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
