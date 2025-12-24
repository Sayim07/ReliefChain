'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { transactions } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { generateSpendingReport } from '@/ai/flows/generate-spending-reports';
import { FileText, Wand2, ShieldX } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '../ui/skeleton';

export default function ReportGenerator() {
  const [report, setReport] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const isAdminOrAuditor =
    user?.role === 'Admin' || user?.role === 'Public Auditor';

  const handleGenerateReport = async () => {
    setIsLoading(true);
    setReport('');
    try {
      const transactionJson = JSON.stringify(transactions);
      const result = await generateSpendingReport({
        transactionData: transactionJson,
      });
      setReport(result.report);
    } catch (error) {
      console.error('Failed to generate report:', error);
      toast({
        title: 'Error Generating Report',
        description:
          'There was a problem generating the spending report. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAdminOrAuditor) {
    return (
      <Card className="text-center">
        <CardHeader>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <ShieldX className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="mt-4">Access Denied</CardTitle>
          <CardDescription>
            You do not have permission to generate spending reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            This feature is restricted to Admins and Public Auditors. Please
            contact an administrator for access.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle>Generate Spending Report</CardTitle>
          <CardDescription>
            Use AI to summarize and categorize transaction data for simplified
            audits.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <p className="text-sm text-muted-foreground">
            This tool analyzes the complete transaction history to produce a
            comprehensive report, highlighting key spending patterns,
            categorizing expenses, and identifying any noteworthy activities.
          </p>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleGenerateReport}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <svg
                  className="-ml-1 mr-3 h-5 w-5 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>{' '}
                Generating...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" /> Generate with AI
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Generated Report</CardTitle>
          <CardDescription>
            The AI-generated spending analysis will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="pt-4 space-y-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/6" />
              </div>
            </div>
          )}
          {report ? (
            <Textarea
              readOnly
              value={report}
              className="h-96 w-full whitespace-pre-wrap font-mono text-sm"
            />
          ) : (
            !isLoading && (
              <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed text-center text-muted-foreground">
                <FileText className="mb-4 h-12 w-12" />
                <p>Your report is waiting to be generated.</p>
              </div>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
