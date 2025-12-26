'use client';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Transaction, Wallet, UserRole } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const DONOR_INITIAL_BALANCE = 10000;

interface TransactionContextType {
  transactions: Transaction[];
  wallets: Wallet[];
  loading: boolean;
  addTransaction: (transactionData: Omit<Transaction, 'id' | 'date' | 'status' | 'from' | 'to'>) => void;
  getWalletById: (id: string) => Wallet | undefined;
  createWallet: (name: string, role: UserRole) => Wallet;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

// Initial Data - pre-defined system wallets
const initialWallets: Wallet[] = [
  // Donors
  { id: 'donor-goku', name: 'Goku', balance: 10000, role: 'Donor' },
  { id: 'donor-vegeta', name: 'Vegeta', balance: 10000, role: 'Donor' },
  // Admin
  { id: 'admin-lord-beerus', name: 'Lord Beerus', balance: 0, role: 'Admin' },
  // Beneficiaries
  { id: 'beneficiary-gohan', name: 'Gohan', balance: 0, role: 'Beneficiary' },
  { id: 'beneficiary-trunks', name: 'Trunks', balance: 0, role: 'Beneficiary' },
  // Relief Partners
  { id: 'partner-secure-shelter', name: 'Secure Shelter Homes', balance: 0, role: 'Relief Partner'},
  { id: 'partner-medical-aid', name: 'Medical Aid Group', balance: 0, role: 'Relief Partner'},
  // Public Observer - can be kept for transparency, has no financial role
  { id: 'observer-whis', name: 'Whis', balance: 0, role: 'Public Observer' },
];

export function TransactionProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const storedTxs = localStorage.getItem('reliefchain-transactions');
      
      const storedWallets = localStorage.getItem('reliefchain-wallets');
      
      if (!storedWallets || JSON.parse(storedWallets).length === 0) {
        setWallets(initialWallets);
        setTransactions([]);
        localStorage.setItem('reliefchain-wallets', JSON.stringify(initialWallets));
        localStorage.setItem('reliefchain-transactions', JSON.stringify([]));
      } else {
        const parsedWallets = JSON.parse(storedWallets);
        // Simple check to see if the stored wallets match the new structure.
        // If not, reset to the new initialWallets.
        const beerusExists = parsedWallets.some((w: Wallet) => w.id === 'admin-lord-beerus');
        if (beerusExists) {
            setWallets(parsedWallets);
            setTransactions(storedTxs ? JSON.parse(storedTxs) : []);
        } else {
             setWallets(initialWallets);
             setTransactions([]);
             localStorage.setItem('reliefchain-wallets', JSON.stringify(initialWallets));
             localStorage.setItem('reliefchain-transactions', JSON.stringify([]));
        }
      }

    } catch (error) {
      console.error("Failed to read from localStorage", error);
      // If reading fails, set to initial state
      setWallets(initialWallets);
      setTransactions([]);
    } finally {
        setLoading(false);
    }
  }, []);
  
  // Persist state to localStorage whenever it changes
  useEffect(() => {
    if (loading) return;
    try {
        localStorage.setItem('reliefchain-transactions', JSON.stringify(transactions));
        localStorage.setItem('reliefchain-wallets', JSON.stringify(wallets));
    } catch (error) {
        console.error("Failed to write to localStorage", error);
    }
  }, [transactions, wallets, loading]);


  const getWalletById = useCallback((id: string) => {
    return wallets.find(w => w.id === id);
  }, [wallets]);
  
  // This function is now only for potential dynamic extension, but not used by the UI flow.
  const createWallet = useCallback((name: string, role: UserRole): Wallet => {
    const newWallet: Wallet = {
      id: `${role.toLowerCase().replace(' ','-')}-${name.toLowerCase().replace(' ', '-')}-${Date.now()}`,
      name,
      role,
      balance: role === 'Donor' ? DONOR_INITIAL_BALANCE : 0
    };
    
    setWallets(prevWallets => {
      const newWallets = [...prevWallets, newWallet];
      
      if (newWallet.role === 'Donor' && newWallet.balance > 0) {
         const newTransaction: Transaction = {
          id: `txn_${Date.now()}`,
          date: new Date().toISOString(),
          fromId: 'system',
          toId: newWallet.id,
          amount: newWallet.balance,
          type: 'Dummy Refill',
          status: 'Completed'
        };
        setTransactions(prevTxs => [newTransaction, ...prevTxs]);
      }
      
      return newWallets;
    });

    return newWallet;

  }, []);


  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'date' | 'status' | 'from' | 'to'>) => {
    const fromWallet = getWalletById(transactionData.fromId);
    const toWallet = getWalletById(transactionData.toId);
    
    if (transactionData.fromId !== 'system' && !fromWallet) {
        toast({ title: 'Transaction Failed', description: `Sender wallet not found.`, variant: 'destructive' });
        return;
    }
     if (!toWallet) {
        toast({ title: 'Transaction Failed', description: `Recipient wallet not found.`, variant: 'destructive' });
        return;
    }
    
    const newTransaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      date: new Date().toISOString(),
      status: 'Completed',
      ...transactionData,
    };

    let isValid = true;
    
    setWallets(currentWallets => {
      const newWallets = currentWallets.map(w => ({...w}));
      
      const fromWalletIndex = newWallets.findIndex(w => w.id === newTransaction.fromId);
      const toWalletIndex = newWallets.findIndex(w => w.id === newTransaction.toId);

      // --- Debit Logic ---
      if (fromWalletIndex > -1) {
          if (newWallets[fromWalletIndex].balance < newTransaction.amount) {
              toast({ title: 'Transaction Failed', description: `Insufficient funds in ${newWallets[fromWalletIndex].name}.`, variant: 'destructive' });
              isValid = false;
          } else {
              newWallets[fromWalletIndex].balance -= newTransaction.amount;
          }
      } else if (newTransaction.fromId !== 'system') {
          toast({ title: 'Transaction Failed', description: `Sender not found.`, variant: 'destructive' });
          isValid = false;
      }

      if (!isValid) return currentWallets;

       // --- Credit Logic ---
      if (toWalletIndex > -1) {
          newWallets[toWalletIndex].balance += newTransaction.amount;
      } else {
          toast({ title: 'Transaction Failed', description: `Recipient not found.`, variant: 'destructive' });
          isValid = false;
      }
      
      if(isValid) {
        setTransactions(prev => [newTransaction, ...prev]);
        return newWallets;
      }
      
      return currentWallets;
    });

  }, [getWalletById, toast, wallets]);


  const value = { transactions, wallets, loading, addTransaction, getWalletById, createWallet };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
}

// Create a custom hook to use the context
export function useTransactions() {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
}
