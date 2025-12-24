'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Rocket, Zap } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function TransactionSimulation() {
  const [amount, setAmount] = useState('');
  const [estimatedFee, setEstimatedFee] = useState<number | null>(null);
  const { toast } = useToast();

  const handleSimulate = () => {
    const numAmount = parseFloat(amount);
    if (!isNaN(numAmount) && numAmount > 0) {
      // Simplified fee calculation logic
      const baseFee = 0.005; // L1 fee
      const l2Fee = 0.001; // L2 fee
      const totalFee = baseFee + l2Fee;
      setEstimatedFee(totalFee * numAmount);
    } else {
      setEstimatedFee(null);
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid positive number for the amount.',
        variant: 'destructive',
      });
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Simulate Transaction</CardTitle>
        <CardDescription>
          Estimate transaction costs before sending funds.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex-grow">
        <div className="space-y-2">
          <Label htmlFor="beneficiary">Beneficiary</Label>
          <Select>
            <SelectTrigger id="beneficiary">
              <SelectValue placeholder="Select a beneficiary" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rc-01">Red Cross</SelectItem>
              <SelectItem value="wfp-01">World Food Program</SelectItem>
              <SelectItem value="lca-01">Local Clinic Alpha</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="amount">Amount (USDC)</Label>
          <Input
            id="amount"
            type="number"
            placeholder="e.g., 1000"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
        </div>
        {estimatedFee !== null && (
          <div className="flex items-start rounded-lg border border-dashed p-3 text-sm animate-in fade-in">
            <Zap className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
            <div>
              <p className="font-semibold">
                Estimated Fee: {estimatedFee.toFixed(4)} USDC
              </p>
              <p className="text-xs text-muted-foreground">
                Includes estimated L1 and L2 network fees based on amount.
              </p>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSimulate} className="w-full">
          <Rocket className="mr-2 h-4 w-4" />
          Simulate
        </Button>
      </CardFooter>
    </Card>
  );
}
