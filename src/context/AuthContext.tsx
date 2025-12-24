'use client';

import type { User, UserRole } from '@/lib/types';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const getAvatar = (role: UserRole) => {
  if (role === 'Admin')
    return PlaceHolderImages.find(p => p.id === 'avatar-admin')?.imageUrl ?? '';
  if (role === 'Public Auditor')
    return (
      PlaceHolderImages.find(p => p.id === 'avatar-auditor')?.imageUrl ?? ''
    );
  return PlaceHolderImages.find(p => p.id === 'avatar-user')?.imageUrl ?? '';
};

const MOCK_USERS: Record<UserRole, User> = {
  Admin: {
    name: 'Admin User',
    email: 'admin@reliefchain.org',
    role: 'Admin',
    avatar: getAvatar('Admin'),
  },
  'Public Auditor': {
    name: 'Public Auditor',
    email: 'auditor@reliefchain.org',
    role: 'Public Auditor',
    avatar: getAvatar('Public Auditor'),
  },
  Standard: {
    name: 'Standard User',
    email: 'user@reliefchain.org',
    role: 'Standard',
    avatar: getAvatar('Standard'),
  },
};

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void;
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
      const storedUserRole = localStorage.getItem('userRole') as UserRole | null;
      if (storedUserRole && MOCK_USERS[storedUserRole]) {
        setUser(MOCK_USERS[storedUserRole]);
      }
    } catch (error) {
      console.error('Could not access localStorage', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (role: UserRole) => {
    const userToLogin = MOCK_USERS[role];
    if (userToLogin) {
      try {
        localStorage.setItem('userRole', role);
      } catch (error) {
        console.error('Could not access localStorage', error);
      }
      setUser(userToLogin);
      router.push('/');
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem('userRole');
    } catch (error) {
      console.error('Could not access localStorage', error);
    }
    setUser(null);
    router.push('/login');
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
