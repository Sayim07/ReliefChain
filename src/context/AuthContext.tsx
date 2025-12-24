'use client';

import type { User, UserRole } from '@/lib/types';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

interface AuthContextType {
  user: User | null;
  login: (name: string, role: UserRole) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Define initial balances for different user roles
const initialBalances: Record<UserRole, number> = {
  'Admin': 0, // Admin can mint funds, so they start with 0
  'Donor': 10000,
  'Beneficiary': 0, // Beneficiaries receive funds from the Admin
  'Relief Partner': 0,
  'Public Observer': 0,
};


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('reliefchain-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        // Ensure user object has a balance, if not, set it.
        if (typeof parsedUser.balance === 'undefined') {
          parsedUser.balance = initialBalances[parsedUser.role] ?? 0;
        }
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Could not access localStorage', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (name: string, role: UserRole) => {
    const userToLogin: User = {
      name,
      role,
      balance: initialBalances[role] ?? 0,
    };
    try {
      localStorage.setItem('reliefchain-user', JSON.stringify(userToLogin));
    } catch (error) {
      console.error('Could not access localStorage', error);
    }
    setUser(userToLogin);

    // Redirect based on role
    let path = role.toLowerCase().replace(' ', '-');
    if (path === 'relief-partner') {
      path = 'partner';
    }
    router.push(`/${path}`);
  };

  const logout = () => {
    try {
      localStorage.removeItem('reliefchain-user');
      // Also clear transaction data for a full reset
      localStorage.removeItem('reliefchain-transactions');
      localStorage.removeItem('reliefchain-wallets');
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
