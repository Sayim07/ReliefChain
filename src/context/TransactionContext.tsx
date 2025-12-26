'use client';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Transaction, Wallet, User } from '@/lib/types';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';

// Define the shape of the context state
interface TransactionContextType {
  transactions: Transaction[];
  wallets: Wallet[];
  users: User[];
  loading: boolean;
  addTransaction: (transactionData: Omit<Transaction, 'id' | 'date' | 'status'>) => void;
  getWalletByName: (name: string) => Wallet | undefined;
}

// Create the context
const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

// Initial Data - wallets for system entities, users are now dynamic
const initialWallets: Wallet[] = [
  { id: 'treasury', name: 'ReliefChain Treasury', balance: 100000, type: 'Treasury' },
];

const getInitialUsers = (): User[] => {
   if (typeof window === 'undefined') return [];
  try {
    const storedUsers = localStorage.getItem('reliefchain-users');
    return storedUsers ? JSON.parse(storedUsers) : [];
  } catch {
    return [];
  }
}


// Create the provider component
export function TransactionProvider({ children }: { children: ReactNode }) {
  const { user: authUser } = useAuth();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const storedTxs = localStorage.getItem('reliefchain-transactions');
      setTransactions(storedTxs ? JSON.parse(storedTxs) : []);
      
      const storedWallets = localStorage.getItem('reliefchain-wallets');
      setWallets(storedWallets ? JSON.parse(storedWallets) : initialWallets);

      const storedUsers = localStorage.getItem('reliefchain-users');
      setUsers(storedUsers ? JSON.parse(storedUsers) : [])

    } catch (error) {
      console.error("Failed to read from localStorage", error);
    } finally {
        setLoading(false);
    }
  }, []);
  
  // This effect will re-sync the users state if it's updated elsewhere (e.g. AuthContext)
  // This is crucial for the "live" update feel.
  useEffect(() => {
    const handleStorageChange = () => {
       const storedUsers = localStorage.getItem('reliefchain-users');
       if (storedUsers) {
         setUsers(JSON.parse(storedUsers));
       }
        const storedWallets = localStorage.getItem('reliefchain-wallets');
       if (storedWallets) {
         setWallets(JSON.parse(storedWallets));
       }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);


  // Persist state to localStorage whenever it changes
  useEffect(() => {
    if (loading) return;
    try {
        localStorage.setItem('reliefchain-transactions', JSON.stringify(transactions));
        localStorage.setItem('reliefchain-wallets', JSON.stringify(wallets));
        localStorage.setItem('reliefchain-users', JSON.stringify(users));
        
        // Also update the currently logged-in user's data in their specific storage item
        // to keep the header balance consistent.
        if (authUser) {
            const currentAuthUserData = users.find(u => u.id === authUser.id);
            if (currentAuthUserData) {
                // To prevent race conditions, merge with existing stored user data
                const existingStoredUser = JSON.parse(localStorage.getItem('reliefchain-user') || '{}');
                const updatedStoredUser = { ...existingStoredUser, ...currentAuthUserData };
                localStorage.setItem('reliefchain-user', JSON.stringify(updatedStoredUser));
            }
        }

    } catch (error) {
        console.error("Failed to write to localStorage", error);
    }
  }, [transactions, wallets, users, loading, authUser]);


  const getWalletByName = useCallback((name: string) => {
    return wallets.find(w => w.name === name);
  }, [wallets]);


  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'date' | 'status'>) => {
    if (!authUser) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to perform a transaction.' });
      return;
    }

    const newTransaction: Transaction = {
      ...transactionData,
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      date: new Date().toISOString(),
      status: 'Completed',
    };

    let isValid = true;
    let newWallets = [...wallets];
    let newUsers = [...users];

    // Find participants in the dynamic lists
    const fromWallet = newWallets.find(w => w.id === newTransaction.fromId);
    const toWallet = newWallets.find(w => w.id === newTransaction.toId);
    let fromUser = newUsers.find(u => u.id === newTransaction.fromId);
    let toUser = newUsers.find(u => u.id === newTransaction.toId);

    // --- Debit Logic ---
    if (fromWallet) {
        if (fromWallet.balance < newTransaction.amount) {
            toast({ title: 'Transaction Failed', description: `Insufficient funds in ${fromWallet.name}.`, variant: 'destructive' });
            isValid = false;
        } else {
            fromWallet.balance -= newTransaction.amount;
        }
    } else if (fromUser) {
        if (fromUser.balance < newTransaction.amount) {
            toast({ title: 'Transaction Failed', description: 'Insufficient funds.', variant: 'destructive' });
            isValid = false;
        } else {
            fromUser.balance -= newTransaction.amount;
        }
    } else {
        toast({ title: 'Transaction Failed', description: `Sender ${newTransaction.from} not found.`, variant: 'destructive' });
        isValid = false;
    }

    if (!isValid) return;

     // --- Credit Logic ---
    if (toWallet) {
        toWallet.balance += newTransaction.amount;
    } else if (toUser) {
        toUser.balance += newTransaction.amount;
    } else {
        // If recipient is a Relief Partner who is joining for the first time
        if (newTransaction.type === 'Spend') {
             const newPartnerWallet: Wallet = {
                id: newTransaction.toId as string,
                name: newTransaction.to,
                balance: newTransaction.amount,
                type: 'Relief Partner'
            };
            newWallets.push(newPartnerWallet);
        } else {
            toast({ title: 'Transaction Failed', description: `Recipient ${newTransaction.to} not found.`, variant: 'destructive' });
            isValid = false;
        }
    }

    if (isValid) {
        setTransactions(prev => [newTransaction, ...prev]);
        setWallets(newWallets);
        setUsers(newUsers);

        toast({
            title: 'Transaction Successful',
            description: `${newTransaction.type} of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(newTransaction.amount)} completed.`,
        });
    }

  }, [authUser, toast, wallets, users]);


  const value = { transactions, wallets, users, loading, addTransaction, getWalletByName };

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
