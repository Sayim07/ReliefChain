import type { User } from './types';

// This file simulates a database of registered users for the demo.
export const registeredUsers: User[] = [
  // Admins
  { name: 'Priya', role: 'Admin', balance: 0 },

  // Donors
  { name: 'Rohan', role: 'Donor', balance: 50000 },
  { name: 'Anjali', role: 'Donor', balance: 100000 },

  // Beneficiaries
  { name: 'Vikram', role: 'Beneficiary', balance: 0 },
  { name: 'Sunita', role: 'Beneficiary', balance: 0 },
  { name: 'Manish', role: 'Beneficiary', balance: 0 },

  // Relief Partners are managed as Wallets in TransactionContext, not users here.

  // Public Observers
  { name: 'Isha', role: 'Public Observer', balance: 0 },
];
