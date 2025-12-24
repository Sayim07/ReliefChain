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
import type { Transaction } from '@/lib/types';
import { useEffect, useState } from 'react';

const initialTransactions: Transaction[] = [
  {
    id: 'txn_1',
    date: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    beneficiary: 'Maria Garcia',
    beneficiaryId: '...a1b2',
    amount: 25.5,
    currency: 'USD',
    category: 'Food',
    status: 'Completed',
  },
  {
    id: 'txn_2',
    date: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    beneficiary: 'John Smith',
    beneficiaryId: '...c3d4',
    amount: 50.0,
    currency: 'USD',
    category: 'Medical',
    status: 'Completed',
  },
  {
    id: 'txn_3',
    date: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    beneficiary: 'Aisha Khan',
    beneficiaryId: '...e5f6',
    amount: 75.0,
    currency: 'USD',
    category: 'Shelter',
    status: 'Completed',
  },
  {
    id: 'txn_4',
    date: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    beneficiary: 'David Chen',
    beneficiaryId: '...g7h8',
    amount: 15.75,
    currency: 'USD',
    category: 'Food',
    status: 'Completed',
  },
];

const names = [
  'Fatima Al-Sayed', 'Kenji Tanaka', 'Priya Singh', 'Carlos Gomez', 'Nia Adebayo'
];
const categories: Transaction['category'][] = ['Food', 'Medical', 'Shelter', 'Transport', 'Other'];

function createNewTransaction(id: number): Transaction {
  return {
    id: `txn_${Date.now()}_${id}`,
    date: new Date().toISOString(),
    beneficiary: names[Math.floor(Math.random() * names.length)],
    beneficiaryId: `...${Math.random().toString(16).substring(2, 6)}`,
    amount: parseFloat((Math.random() * 100 + 10).toFixed(2)),
    currency: 'USD',
    category: categories[Math.floor(Math.random() * categories.length)],
    status: 'Completed',
  };
}

function ObserverDashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransactions(prev => [createNewTransaction(prev.length + 1), ...prev.slice(0, 19)]);
    }, 3000); // Add a new transaction every 3 seconds

    return () => clearInterval(interval);
  }, []);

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
                  <TableHead>Beneficiary</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id} className="animate-slide-in-down">
                    <TableCell>
                      {new Date(tx.date).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>{tx.beneficiary}</TableCell>
                    <TableCell>
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(tx.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className="border-primary/50 text-primary bg-primary/10"
                      >
                        {tx.category}
                      </Badge>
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

export default withAuth(ObserverDashboard, ['Public Observer']);
