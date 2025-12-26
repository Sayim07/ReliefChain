import type { User } from './types';

// This file now serves as a seed for the VERY FIRST time the app is loaded.
// After that, the user list is managed dynamically in localStorage via AuthContext and TransactionContext.
export const registeredUsers: User[] = [
  // Admins
  { id: 'admin-sayim', name: 'Sayim', role: 'Admin', balance: 0 },

  // Donors
  { id: 'donor-rohan', name: 'Rohan', role: 'Donor', balance: 50000 },
  { id: 'donor-anjali', name: 'Anjali', role: 'Donor', balance: 100000 },

  // Beneficiaries
  { id: 'beneficiary-vikram', name: 'Vikram', role: 'Beneficiary', balance: 0 },
  { id: 'beneficiary-sunita', name: 'Sunita', role: 'Beneficiary', balance: 0 },

  // Public Observers
  { id: 'observer-isha', name: 'Isha', role: 'Public Observer', balance: 0 },
];
