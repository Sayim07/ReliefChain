'use client';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Transaction, Wallet, User } from '@/lib/types';
import { useAuth } from './AuthContext';
import { useToast } from '@/hooks/use-toast';
import { registeredUsers } from '@/lib/users';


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

// Initial Data
const initialWallets: Wallet[] = [
  { id: 'treasury', name: 'ReliefChain Treasury', balance: 100000, type: 'Treasury' },
  { id: 'partner-1', name: 'Delhi Grocers', balance: 0, type: 'Relief Partner' },
  { id: 'partner-2', name: 'Mumbai Shelter Services', balance: 0, type: 'Relief Partner' },
  { id: 'partner-3', name: 'Chennai Community Clinic', balance: 0, type: 'Relief Partner' },
];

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
      setUsers(storedUsers ? JSON.parse(storedUsers) : registeredUsers)

    } catch (error) {
      console.error("Failed to read from localStorage", error);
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
        localStorage.setItem('reliefchain-users', JSON.stringify(users));
        
        // Also update the currently logged-in user's data in their specific storage item
        // to keep the header balance consistent.
        if (authUser) {
            const currentAuthUserData = users.find(u => u.id === authUser.id);
            if (currentAuthUserData) {
                localStorage.setItem('reliefchain-user', JSON.stringify(currentAuthUserData));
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

    // --- Create copies of state for manipulation ---
    let newWallets = [...wallets];
    let newUsers = [...users];

    // --- Locate participants by ID if available, otherwise by name ---
    const fromWallet = newWallets.find(w => w.id === newTransaction.fromId || w.name === newTransaction.from);
    const toWallet = newWallets.find(w => w.id === newTransaction.toId || w.name === newTransaction.to);
    let fromUser = newUsers.find(u => u.id === newTransaction.fromId || u.name === newTransaction.from);
    let toUser = newUsers.find(u => u.id === newTransaction.toId || u.name === newTransaction.to);

    // --- Debit Logic ---
    if (fromWallet) { // Debiting from a system wallet (e.g., Treasury)
        if (fromWallet.balance < newTransaction.amount) {
            toast({ title: 'Transaction Failed', description: `Insufficient funds in ${fromWallet.name}.`, variant: 'destructive' });
            isValid = false;
        } else {
            fromWallet.balance -= newTransaction.amount;
        }
    } else if (fromUser) { // Debiting from a user's personal balance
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
    // If the recipient isn't found in the current state, check the master list.
    // This handles cases where a user exists but hasn't had a transaction yet.
    if (!toUser && newTransaction.toId) {
        toUser = registeredUsers.find(u => u.id === newTransaction.toId);
        // If found in master list, add them to the dynamic user list for this session
        if(toUser && !newUsers.find(u => u.id === toUser!.id)) {
            newUsers.push(toUser);
            // Re-assign toUser to be the one from the newUsers array we are mutating
            toUser = newUsers.find(u => u.id === newTransaction.toId);
        }
    }
    
    if (toWallet) { // Crediting a system wallet
        toWallet.balance += newTransaction.amount;
    } else if (toUser) { // Crediting a user's personal balance
        toUser.balance += newTransaction.amount;
    } else {
        toast({ title: 'Transaction Failed', description: `Recipient ${newTransaction.to} not found.`, variant: 'destructive' });
        isValid = false;
    }


    // --- Finalize State Update ---
    if (isValid) {
        setTransactions(prev => [newTransaction, ...prev]);
        setWallets(newWallets);
        setUsers(newUsers);

        toast({
            title: 'Transaction Successful',
            description: `${newTransaction.type} of ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(newTransaction.amount)} completed.`,
        });
    } else {
        // If credit failed, we shouldn't proceed. The toast has already been shown.
        // In a real scenario, you'd roll back the debit here. This simulation is simplified.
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
