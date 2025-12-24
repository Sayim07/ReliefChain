'use client';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Scan, History, Banknote } from 'lucide-react';
import { Header } from '@/components/layout/Header';

function ReliefPartnerDashboard() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Relief Partner Terminal" />
      <main className="flex-1 p-4 sm:p-6 bg-transparent">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accept ReliefUSD</CardTitle>
              <Scan className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Scan QR Code</div>
              <p className="text-xs text-muted-foreground">
                to accept payment
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Received Payments</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$1,230.75</div>
              <p className="text-xs text-muted-foreground">
                in today's sales
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card/60 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Redeem Funds</CardTitle>
              <Banknote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Withdraw</div>
              <p className="text-xs text-muted-foreground">
                to your bank account
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default withAuth(ReliefPartnerDashboard, ['Relief Partner']);
