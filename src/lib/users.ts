import type { User } from './types';

// This file simulates a database of registered users for the demo.
export const registeredUsers: User[] = [
  // Admins
  { id: 'admin-sayim', name: 'Sayim', role: 'Admin', balance: 0 },

  // Donors
  { id: 'donor-rohan', name: 'Rohan', role: 'Donor', balance: 50000 },
  { id: 'donor-anjali', name: 'Anjali', role: 'Donor', balance: 100000 },

  // Beneficiaries
  { id: 'beneficiary-vikram', name: 'Vikram', role: 'Beneficiary', balance: 0 },
  { id: 'beneficiary-sunita', name: 'Sunita', role: 'Beneficiary', balance: 0 },
  { id: 'beneficiary-manish', name: 'Manish', role: 'Beneficiary', balance: 0 },

  // Relief Partners are managed as Wallets in TransactionContext, not users here.

  // Public Observers
  { id: 'observer-isha', name: 'Isha', role: 'Public Observer', balance: 0 },
];
