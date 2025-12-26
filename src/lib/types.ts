export type UserRole = 'Admin' | 'Donor' | 'Beneficiary' | 'Relief Partner' | 'Public Observer';

// User type is now for session management, the source of truth is the Wallet
export type User = {
  id: string;
  name: string;
  role: UserRole;
  balance: number; // Keep balance here for easy access in header etc.
};

export type Wallet = {
  id: string;
  name: string;
  balance: number;
  role: UserRole;
};

export type TransactionCategory = 'Food' | 'Shelter' | 'Medical' | 'Transport' | 'Other' | 'Relief' | 'Donation';
export type TransactionType = 'Donation' | 'Distribution' | 'Relief Payment' | 'Redemption' | 'Dummy Refill';


export type Transaction = {
  id: string;
  date: string;
  fromId: string; // Wallet ID or 'system'
  toId: string; // Wallet ID
  amount: number;
  type: TransactionType;
  category?: TransactionCategory;
  status: 'Completed' | 'Pending' | 'Failed';
};
