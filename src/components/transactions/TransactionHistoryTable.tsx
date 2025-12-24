import type { Transaction } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusVariant = {
  Completed: 'default',
  Pending: 'secondary',
  Failed: 'destructive',
} as const;

export default function TransactionHistoryTable({
  transactions,
}: {
  transactions: Transaction[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction History</CardTitle>
        <CardDescription>
          An immutable audit trail of all fund distributions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Beneficiary</TableHead>
                <TableHead className="hidden sm:table-cell">Category</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="hidden w-[100px] sm:table-cell text-center">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map(tx => (
                <TableRow key={tx.id}>
                  <TableCell>
                    <div className="font-medium">{tx.beneficiary}</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      {tx.beneficiaryId}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {tx.category}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {new Date(tx.date).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(tx.amount)}{' '}
                    <span className="text-xs text-muted-foreground">USDC</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-center">
                    <Badge
                      variant={statusVariant[tx.status]}
                      className={cn(
                        tx.status === 'Completed' &&
                          'border-transparent bg-accent text-accent-foreground hover:bg-accent/80',
                        'capitalize'
                      )}
                    >
                      {tx.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
