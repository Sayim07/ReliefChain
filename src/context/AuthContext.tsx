'use client';

import type { User, UserRole } from '@/lib/types';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

// This function now acts as the central user registry manager.
const getRegisteredUsers = (): User[] => {
  if (typeof window === 'undefined') return [];
  try {
    const storedUsers = localStorage.getItem('reliefchain-users');
    return storedUsers ? JSON.parse(storedUsers) : [];
  } catch (error) {
    console.error('Could not access localStorage for users', error);
    return [];
  }
};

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

  const login = (name: string, role: UserRole) => {
    const allUsers = getRegisteredUsers();
    
    // Check if user already exists
    let userToLogin = allUsers.find(u => u.name.toLowerCase() === name.toLowerCase() && u.role === role);

    if (!userToLogin) {
      // If user doesn't exist, create and register them
      const newUser: User = {
        id: `${role.toLowerCase()}-${name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
        name: name,
        role: role,
        balance: role === 'Donor' ? 50000 : 0, // Give donors some initial demo funds
      };
      const updatedUsers = [...allUsers, newUser];
      try {
        localStorage.setItem('reliefchain-users', JSON.stringify(updatedUsers));
      } catch (error) {
        console.error('Could not save new user to localStorage', error);
      }
      userToLogin = newUser;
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
      path = 'public-observer';
    } else if (path === 'relief-partner') {
      path = 'partner';
    }
    router.push(`/${path}`);
  };

  const logout = () => {
    try {
      localStorage.removeItem('reliefchain-user');
      // For a full demo reset, we can clear the other storage items too
      // However, we now want to persist users and wallets between sessions
      // localStorage.removeItem('reliefchain-transactions');
      // localStorage.removeItem('reliefchain-wallets');
      // localStorage.removeItem('reliefchain-users');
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
