import type { User } from './types';

// This file is now DEPRECATED and no longer used as the source of truth.
// The user/wallet list is managed dynamically in localStorage via AuthContext and TransactionContext.
// Keeping it for reference or potential future seeding logic.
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
