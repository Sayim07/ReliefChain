export type UserRole = 'Admin' | 'Donor' | 'Beneficiary' | 'Relief Partner' | 'Public Observer';

export type User = {
  name: string;
  role: UserRole;
};

export type Wallet = {
  id: string;
  name: string;
  balance: number;
  currency: string;
  type: 'Admin' | 'Organization' | 'Beneficiary';
};

export type Transaction = {
  id: string;
  date: string;
  beneficiary: string;
  beneficiaryId: string;
  amount: number;
  currency: string;
  category: 'Food' | 'Shelter' | 'Medical' | 'Transport' | 'Other';
  status: 'Completed' | 'Pending' | 'Failed';
};
