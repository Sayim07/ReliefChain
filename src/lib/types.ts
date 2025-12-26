export type UserRole = 'Admin' | 'Donor' | 'Beneficiary' | 'Relief Partner' | 'Public Observer';

export type User = {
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

export type TransactionCategory = 'Food' | 'Shelter' | 'Medical' | 'Transport' | 'Other' | 'Relief';
export type TransactionType = 'Donation' | 'Distribution' | 'Spend' | 'Redemption';


export type Transaction = {
  id: string;
  date: string;
  from: string;
  to: string;
  amount: number;
  type: TransactionType;
  category?: TransactionCategory;
  status: 'Completed' | 'Pending' | 'Failed';
};
