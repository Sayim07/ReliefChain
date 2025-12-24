import type { Transaction, Wallet } from '@/lib/types';

export const wallets: Wallet[] = [
  { id: 'wallet-1', name: 'Main Relief Fund', balance: 1250350.75, currency: 'USDC', type: 'Admin' },
  { id: 'wallet-2', name: 'Field Operations', balance: 75250.25, currency: 'USDC', type: 'Organization' },
  { id: 'wallet-3', name: 'Beneficiary Group A', balance: 12500.00, currency: 'USDC', type: 'Beneficiary' },
  { id: 'wallet-4', name: 'Medical Supplies Fund', balance: 250000.00, currency: 'USDC', type: 'Organization' },
];

export const transactions: Transaction[] = [
  { id: 'tx-1', date: '2024-07-29T10:30:00Z', beneficiary: 'Red Cross', beneficiaryId: 'rc-01', amount: 50000, currency: 'USDC', category: 'Shelter', status: 'Completed' },
  { id: 'tx-2', date: '2024-07-29T09:15:00Z', beneficiary: 'World Food Program', beneficiaryId: 'wfp-01', amount: 75000, currency: 'USDC', category: 'Food', status: 'Completed' },
  { id: 'tx-3', date: '2024-07-28T18:00:00Z', beneficiary: 'Local Clinic Alpha', beneficiaryId: 'lca-01', amount: 25000, currency: 'USDC', category: 'Medical', status: 'Completed' },
  { id: 'tx-4', date: '2024-07-28T15:45:00Z', beneficiary: 'Transport Services Inc.', beneficiaryId: 'tsi-01', amount: 12000, currency: 'USDC', category: 'Transport', status: 'Completed' },
  { id: 'tx-5', date: '2024-07-27T12:00:00Z', beneficiary: 'Red Cross', beneficiaryId: 'rc-01', amount: 30000, currency: 'USDC', category: 'Shelter', status: 'Completed' },
  { id: 'tx-6', date: '2024-07-27T11:00:00Z', beneficiary: 'Central Supplies', beneficiaryId: 'cs-01', amount: 5500, currency: 'USDC', category: 'Other', status: 'Completed' },
  { id: 'tx-7', date: '2024-07-26T14:20:00Z', beneficiary: 'World Food Program', beneficiaryId: 'wfp-01', amount: 60000, currency: 'USDC', category: 'Food', status: 'Completed' },
  { id: 'tx-8', date: '2024-07-26T09:00:00Z', beneficiary: 'Local Clinic Bravo', beneficiaryId: 'lcb-01', amount: 15000, currency: 'USDC', category: 'Medical', status: 'Pending' },
  { id: 'tx-9', date: '2024-07-25T16:50:00Z', beneficiary: 'Red Cross', beneficiaryId: 'rc-01', amount: 22000, currency: 'USDC', category: 'Shelter', status: 'Completed' },
  { id: 'tx-10', date: '2024-07-25T11:30:00Z', beneficiary: 'Tech Solutions Ltd.', beneficiaryId: 'tsl-01', amount: 8000, currency: 'USDC', category: 'Other', status: 'Failed' },
  { id: 'tx-11', date: '2024-07-24T13:00:00Z', beneficiary: 'World Food Program', beneficiaryId: 'wfp-01', amount: 90000, currency: 'USDC', category: 'Food', status: 'Completed' },
  { id: 'tx-12', date: '2024-07-24T10:10:00Z', beneficiary: 'Transport Services Inc.', beneficiaryId: 'tsi-01', amount: 13500, currency: 'USDC', category: 'Transport', status: 'Completed' },
];
