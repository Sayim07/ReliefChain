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

const getRegisteredWallets = (): any[] => {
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
    const allWallets = getRegisteredWallets();
    
    let userToLogin : User | null = null;
    
    // For Relief Partners, they log into a pre-existing "wallet" entity.
    // We find the corresponding user-like object from the wallets list.
    if (role === 'Relief Partner') {
        const partnerWallet = allWallets.find(w => w.name.toLowerCase() === name.toLowerCase() && w.type === 'Relief Partner');
        if (partnerWallet) {
            // Adapt the wallet object to look like a User for the session
            userToLogin = {
                id: partnerWallet.id,
                name: partnerWallet.name,
                role: 'Relief Partner',
                balance: partnerWallet.balance,
            };
        } else {
             // If a partner with that name doesn't exist in the predefined list, we don't allow login.
            console.error(`Attempted to log in as non-existent Relief Partner: ${name}`);
            // In a real app, you'd show an error toast here.
            return;
        }
    } else {
        // For all other roles, we check if the user already exists in the user list.
        userToLogin = allUsers.find(u => u.name.toLowerCase() === name.toLowerCase() && u.role === role);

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
    }

    if (!userToLogin) {
        // This case should not be hit if logic is correct, but as a safeguard:
        console.error("Login failed: could not find or create user.");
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
      path = 'public-observer';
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
