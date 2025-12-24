'use client';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Transaction, Wallet, TransactionType, TransactionCategory } from '@/lib/types';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';


// Define the shape of the context state
interface TransactionContextType {
  transactions: Transaction[];
  wallets: Wallet[];
  loading: boolean;
  addTransaction: (transactionData: Omit<Transaction, 'id' | 'date' | 'status'>) => void;
  getWalletByName: (name: string) => Wallet | undefined;
}

// Create the context
const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

// Initial Data
const initialWallets: Wallet[] = [
  { id: 'treasury', name: 'ReliefChain Treasury', balance: 0, type: 'Treasury' },
  { id: 'partner-1', name: 'Global Food Mart', balance: 0, type: 'Relief Partner' },
  { id: 'partner-2', name: 'Secure Shelter Homes', balance: 0, type: 'Relief Partner' },
  { id: 'partner-3', name: 'Community Clinic', balance: 0, type: 'Relief Partner' },
];

// Create the provider component
export function TransactionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const storedTxs = localStorage.getItem('reliefchain-transactions');
      if (storedTxs) {
        setTransactions(JSON.parse(storedTxs));
      }
      const storedWallets = localStorage.getItem('reliefchain-wallets');
      if (storedWallets) {
        setWallets(JSON.parse(storedWallets));
      } else {
        setWallets(initialWallets);
      }
    } catch (error) {
      console.error("Failed to read from localStorage", error);
    } finally {
        setLoading(false);
    }
  }, []);

  // Persist state to localStorage whenever it changes
  useEffect(() => {
    if (!loading) {
        try {
            localStorage.setItem('reliefchain-transactions', JSON.stringify(transactions));
        } catch (error) {
            console.error("Failed to write transactions to localStorage", error);
        }
    }
  }, [transactions, loading]);

  useEffect(() => {
    if (!loading) {
        try {
            localStorage.setItem('reliefchain-wallets', JSON.stringify(wallets));
        } catch (error) {
            console.error("Failed to write wallets to localStorage", error);
        }
    }
  }, [wallets, loading]);


  const getWalletByName = useCallback((name: string) => {
    return wallets.find(w => w.name === name);
  }, [wallets]);


  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'date' | 'status'>) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to perform a transaction.',
      });
      return;
    }

    const newTransaction: Transaction = {
      ...transactionData,
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      date: new Date().toISOString(),
      status: 'Completed',
    };

    // --- State update logic ---
    setTransactions(prev => [newTransaction, ...prev]);

    setWallets(currentWallets => {
      const newWallets = [...currentWallets];

      const fromWallet = newWallets.find(w => w.name === newTransaction.from);
      const toWallet = newWallets.find(w => w.name === newTransaction.to);

      let fromUser = user.name === newTransaction.from ? user : null;
      let toUser = user.name === newTransaction.to ? user : null;

      // Handle sending from User's balance
      if (fromUser) {
        if (fromUser.balance < newTransaction.amount) {
           toast({ title: 'Transaction Failed', description: 'Insufficient funds.', variant: 'destructive' });
           // Revert transaction addition
           setTransactions(prev => prev.filter(t => t.id !== newTransaction.id));
           return currentWallets;
        }
        // This is tricky because we can't directly modify auth context state here.
        // The user object itself doesn't update, only the visual representation in localstorage.
        // This is a limitation of this simulated auth system. A real app would have a central user store.
        const updatedUser = { ...fromUser, balance: fromUser.balance - newTransaction.amount };
        localStorage.setItem('reliefchain-user', JSON.stringify(updatedUser));
      }
      // Handle sending from a system Wallet
      else if (fromWallet) {
        if (fromWallet.balance < newTransaction.amount) {
          toast({ title: 'Transaction Failed', description: `Insufficient funds in ${fromWallet.name}.`, variant: 'destructive' });
          setTransactions(prev => prev.filter(t => t.id !== newTransaction.id));
          return currentWallets;
        }
        fromWallet.balance -= newTransaction.amount;
      }


      // Handle receiving to User's balance
      if (toUser) {
         const updatedUser = { ...toUser, balance: toUser.balance + newTransaction.amount };
         localStorage.setItem('reliefchain-user', JSON.stringify(updatedUser));
      }
      // Handle receiving to a system Wallet
      else if (toWallet) {
        toWallet.balance += newTransaction.amount;
      }

      return newWallets;
    });


    toast({
      title: 'Transaction Successful',
      description: `${newTransaction.type} of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(newTransaction.amount)} completed.`,
    });

  }, [user, toast]);


  const value = { transactions, wallets, loading, addTransaction, getWalletByName };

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
