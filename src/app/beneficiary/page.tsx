'use client';
import withAuth from '@/components/auth/withAuth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Wallet, ShoppingCart, Grip } from 'lucide-react';
import { Header } from '@/components/layout/Header';


function BeneficiaryDashboard() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header pageTitle="Beneficiary Dashboard" />
      <main className="flex-1 p-6 bg-background">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">View Balance</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$450.50</div>
              <p className="text-xs text-muted-foreground">
                Available ReliefUSD
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Spend ReliefUSD</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Find Merchant</div>
              <p className="text-xs text-muted-foreground">
                Use your funds for supplies
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Spending Categories
              </CardTitle>
              <Grip className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3 Categories</div>
              <p className="text-xs text-muted-foreground">
                Food, Water, Shelter
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default withAuth(BeneficiaryDashboard, ['Beneficiary']);
