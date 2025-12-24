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

const mockTransactions: Transaction[] = [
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
  {
    id: 'txn_5',
    date: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    beneficiary: 'Fatima Al-Sayed',
    beneficiaryId: '...i9j0',
    amount: 120.0,
    currency: 'USD',
    category: 'Transport',
    status: 'Completed',
  },
];

function ObserverDashboard() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Public Observer" />
      <main className="flex-1 p-6 bg-background">
        <Card>
          <CardHeader>
            <CardTitle>Live Transaction Feed</CardTitle>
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
                {mockTransactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      {new Date(tx.date).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>{tx.beneficiary}</TableCell>
                    <TableCell>
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(tx.amount)}{' '}
                      USD
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{tx.category}</Badge>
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
