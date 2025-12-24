import { transactions } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '../ui/button';
import { ArrowRight } from 'lucide-react';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

export default function RecentTransactions() {
  const recent = transactions.slice(0, 5);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-start">
        <div className="grid gap-2">
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            The latest distributions from the relief funds.
          </CardDescription>
        </div>
        <Button asChild size="sm" className="ml-auto gap-1" variant="outline">
          <Link href="/transactions">
            View All
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="grid gap-6 flex-grow">
        {recent.map(tx => (
          <div key={tx.id} className="flex items-center gap-4">
            <Avatar className="hidden h-9 w-9 sm:flex">
              <AvatarFallback>
                {tx.beneficiary.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
              <p className="text-sm font-medium leading-none">{tx.beneficiary}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(tx.date).toLocaleDateString()}
              </p>
            </div>
            <div className="ml-auto text-right font-medium">
              <div>
                -
                {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                }).format(tx.amount)}{' '}
                <span className="text-xs text-muted-foreground">USDC</span>
              </div>
              <div className="text-xs font-normal text-muted-foreground">
                <Badge
                  variant={
                    tx.status === 'Completed'
                      ? 'default'
                      : tx.status === 'Pending'
                      ? 'secondary'
                      : 'destructive'
                  }
                  className={cn(
                    'capitalize',
                    tx.status === 'Completed' &&
                      'border-transparent bg-accent text-accent-foreground'
                  )}
                >
                  {tx.status}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
