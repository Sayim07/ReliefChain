'use client';

import type { User, UserRole } from '@/lib/types';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { registeredUsers } from '@/lib/users';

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
    // Find the user from our "registered" list
    const userToLogin = registeredUsers.find(u => u.name === name && u.role === role);

    if (!userToLogin) {
      // In a real app, you'd show an error. Here, we just won't log in.
      console.error("User not found or role mismatch");
      // For the demo, we'll create a temporary user object if not found,
      // but their data won't persist if they are not in the main user list.
      const tempUser = { name, role, balance: 0 };
       try {
        localStorage.setItem('reliefchain-user', JSON.stringify(tempUser));
      } catch (error) {
        console.error('Could not access localStorage', error);
      }
      setUser(tempUser);

    } else {
       try {
        localStorage.setItem('reliefchain-user', JSON.stringify(userToLogin));
      } catch (error) {
        console.error('Could not access localStorage', error);
      }
      setUser(userToLogin);
    }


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
      localStorage.removeItem('reliefchain-transactions');
      localStorage.removeItem('reliefchain-wallets');
      localStorage.removeItem('reliefchain-users');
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
