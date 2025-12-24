'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating spending reports from transaction history.
 *
 * The flow takes transaction data as input and uses an LLM to summarize and categorize the data into a spending report.
 * The generated report helps auditors easily oversee financial transactions, ensuring transparency and accountability.
 *
 * @exports generateSpendingReport - An asynchronous function that triggers the spending report generation flow.
 * @exports GenerateSpendingReportInput - The input type for the generateSpendingReport function.
 * @exports GenerateSpendingReportOutput - The output type for the generateSpendingReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema for the spending report generation flow
const GenerateSpendingReportInputSchema = z.object({
  transactionData: z.string().describe('A JSON string containing the transaction history data.'),
});
export type GenerateSpendingReportInput = z.infer<typeof GenerateSpendingReportInputSchema>;

// Define the output schema for the spending report generation flow
const GenerateSpendingReportOutputSchema = z.object({
  report: z.string().describe('A summarized and categorized spending report.'),
});
export type GenerateSpendingReportOutput = z.infer<typeof GenerateSpendingReportOutputSchema>;

/**
 * Asynchronously generates a spending report from the provided transaction data.
 * @param {GenerateSpendingReportInput} input - The input data containing the transaction history.
 * @returns {Promise<GenerateSpendingReportOutput>} - A promise that resolves to the generated spending report.
 */
export async function generateSpendingReport(input: GenerateSpendingReportInput): Promise<GenerateSpendingReportOutput> {
  return generateSpendingReportFlow(input);
}

// Define the prompt for the LLM to generate the spending report
const generateSpendingReportPrompt = ai.definePrompt({
  name: 'generateSpendingReportPrompt',
  input: {schema: GenerateSpendingReportInputSchema},
  output: {schema: GenerateSpendingReportOutputSchema},
  prompt: `You are an experienced financial auditor tasked with generating a clear and concise spending report from transaction data.

  Your goal is to summarize and categorize the provided transaction data into a human-readable report that highlights key spending patterns and insights.

  Analyze the following transaction data (provided as a JSON string):
  {{{transactionData}}}

  Based on your analysis, generate a spending report that includes:
  - A summary of total spending.
  - Categorization of spending by type (e.g., beneficiary, purpose).
  - Identification of any unusual or noteworthy transactions.
  - Overall assessment of the financial activity.

  Ensure that the report is easy to understand and provides a clear overview of the spending activity.
  The output should be a well-formatted, readable spending report.
  `,
});

// Define the Genkit flow for generating the spending report
const generateSpendingReportFlow = ai.defineFlow(
  {
    name: 'generateSpendingReportFlow',
    inputSchema: GenerateSpendingReportInputSchema,
    outputSchema: GenerateSpendingReportOutputSchema,
  },
  async input => {\n    const {output} = await generateSpendingReportPrompt(input);
    return output!;
  }
);
