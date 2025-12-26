export type UserRole = 'Admin' | 'Donor' | 'Beneficiary' | 'Relief Partner' | 'Public Observer';

export type User = {
  id: string;
  name: string;
  role: UserRole;
  balance: number;
};

export type Wallet = {
  id: string;
  name: string;
  balance: number;
  type: 'Treasury' | 'Relief Partner';
};

export type TransactionCategory = 'Food' | 'Shelter' | 'Medical' | 'Transport' | 'Other' | 'Relief' | 'Donation';
export type TransactionType = 'Donation' | 'Distribution' | 'Spend' | 'Redemption';


export type Transaction = {
  id: string;
  date: string;
  from: string; // Can be a User name or Wallet name
  fromId?: string; // Can be a User ID or Wallet ID
  to: string; // Can be a User name or Wallet name
  toId?: string; // Can be a User ID or Wallet ID
  amount: number;
  type: TransactionType;
  category?: TransactionCategory;
  status: 'Completed' | 'Pending' | 'Failed';
};
