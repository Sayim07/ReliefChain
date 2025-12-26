'use client';

import type { User, UserRole } from '@/lib/types';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { useTransactions } from './TransactionContext';

const getWalletsFromStorage = (): any[] => {
  if (typeof window === 'undefined') return [];
  try {
    const storedWallets = localStorage.getItem('reliefchain-wallets');
    return storedWallets ? JSON.parse(storedWallets) : [];
  } catch (error) {
    console.error('Could not access localStorage for wallets', error);
    return [];
  }
}

interface AuthContextType {
  user: User | null;
  login: (name: string, role: UserRole) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const txContext = useTransactions();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('reliefchain-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Could not access localStorage', error);
    } finally {
      setLoading(false);
    }
  }, []);
  
   // Sync user data from transactions context
  useEffect(() => {
    if (user && txContext && !txContext.loading) {
      const latestUserData = txContext.getWalletById(user.id);
      if (latestUserData) {
        // We need to check if balance is different to avoid infinite loops
        if(user.balance !== latestUserData.balance) {
          const updatedUser = { ...user, balance: latestUserData.balance };
          setUser(updatedUser);
          try {
            localStorage.setItem('reliefchain-user', JSON.stringify(updatedUser));
          } catch (e) {
            console.error(e)
          }
        }
      }
    }
  }, [txContext, user, txContext?.loading]);

  const login = (name: string, role: UserRole) => {
    const allWallets = getWalletsFromStorage();
    let userToLogin: User | null = null;
    let existingWallet = allWallets.find(w => w.name.toLowerCase() === name.toLowerCase() && w.role === role);

    if (existingWallet) {
      userToLogin = {
        id: existingWallet.id,
        name: existingWallet.name,
        role: existingWallet.role,
        balance: existingWallet.balance,
      };
    } else {
      if (txContext) {
        const newWallet = txContext.createWallet(name, role);
         userToLogin = {
          id: newWallet.id,
          name: newWallet.name,
          role: newWallet.role,
          balance: newWallet.balance,
        };
      }
    }
    
    if (!userToLogin) {
        console.error("Login failed: could not find or create user wallet.");
        return;
    }
    
    try {
      localStorage.setItem('reliefchain-user', JSON.stringify(userToLogin));
    } catch (error) {
      console.error('Could not access localStorage', error);
    }
    setUser(userToLogin);


    // Redirect based on role
    let path = role.toLowerCase().replace(' ', '-');
    if (path === 'public-observer') {
      path = 'observer';
    } else if (path === 'relief-partner') {
      path = 'partner';
    }
    router.push(`/${path}`);
  };

  const logout = () => {
    try {
      localStorage.removeItem('reliefchain-user');
    } catch (error) {
      console.error('Could not access localStorage', error);
    }
    setUser(null);
    router.push('/');
  };

  const value = { user, login, logout, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
