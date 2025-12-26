import type { User } from './types';

// This file simulates a database of registered users for the demo.
export const registeredUsers: User[] = [
  // Admins
  { name: 'Alice', role: 'Admin', balance: 0 },

  // Donors
  { name: 'Bob', role: 'Donor', balance: 50000 },
  { name: 'Charlie', role: 'Donor', balance: 100000 },

  // Beneficiaries
  { name: 'David', role: 'Beneficiary', balance: 0 },
  { name: 'Eve', role: 'Beneficiary', balance: 0 },
  { name: 'Frank', role: 'Beneficiary', balance: 0 },

  // Relief Partners are managed as Wallets in TransactionContext, not users here.

  // Public Observers
  { name: 'Grace', role: 'Public Observer', balance: 0 },
];
