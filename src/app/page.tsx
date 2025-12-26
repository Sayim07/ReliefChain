'use client';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTransactions } from '@/context/TransactionContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Blocks,
  Shield,
  HeartHandshake,
  User as UserIcon,
  Store,
  Eye,
} from 'lucide-react';
import type { User, UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';


const roles: {
  role: UserRole;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    role: 'Admin',
    icon: Shield,
    description: 'Oversee and manage the entire relief operation.',
  },
  {
    role: 'Donor',
    icon: HeartHandshake,
    description: 'Contribute funds and track their impact in real-time.',
  },
  {
    role: 'Beneficiary',
    icon: UserIcon,
    description: 'Receive and spend relief funds on essential supplies.',
  },
  {
    role: 'Relief Partner',
    icon: Store,
    description: 'Accept ReliefUSD as a verified vendor or service.',
  },
  {
    role: 'Public Observer',
    icon: Eye,
    description: 'Monitor all transactions for full transparency.',
  },
];

export default function EntryPage() {
  const [selectedName, setSelectedName] = useState('');
  const [newName, setNewName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const { user, login } = useAuth();
  const { wallets } = useTransactions();
  const router = useRouter();

  const usersByRole = useMemo(() => {
    return (wallets || []).reduce((acc, w) => {
      if (!acc[w.role]) {
        acc[w.role] = [];
      }
      acc[w.role].push(w);
      return acc;
    }, {} as Record<UserRole, User[]>);

  }, [wallets]);

  useEffect(() => {
    if (user) {
      let path = user.role.toLowerCase().replace(' ', '-');
       if (path === 'public-observer') {
        path = 'observer'; // Use /observer route
      } else if (path === 'relief-partner') {
        path = 'partner';
      }
      router.push(`/${path}`);
    }
  }, [user, router]);

  const handleEnter = () => {
    const nameToLogin = selectedName || newName;
    if (nameToLogin && selectedRole) {
      setIsEntering(true);
      setTimeout(() => {
        login(nameToLogin, selectedRole);
      }, 1000); // Simulate network delay
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setSelectedName('');
    setNewName('');
  };
  
  const handleUserSelect = (name: string) => {
    setSelectedName(name);
    setNewName('');
  }

  if (user) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <Blocks className="h-16 w-16 animate-spin text-primary" />
          <p className="text-lg text-muted-foreground">Redirecting...</p>
        </div>
      </div>
    );
  }

  const nameToEnter = selectedName || newName;
  const canCreateNewUser = selectedRole === 'Donor';


  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="relative w-full max-w-5xl mx-auto text-center">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-green-500/20 rounded-full filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

        <div className="relative z-10">
          <header className="mb-12">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tighter text-white">
              ReliefChain
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-white/80 max-w-2xl mx-auto">
              Transparent Disaster Relief on the Blockchain. Every transaction.
              Tracked in real time.
            </p>
          </header>

          <main>
             {!selectedRole ? (
                <div className="space-y-6 animate-fade-in">
                    <h2 className="text-2xl font-semibold text-white">Choose Your Role</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {roles.map(({ role, icon: Icon, description }) => (
                        <Card
                        key={role}
                        onClick={() => handleRoleSelect(role)}
                        className={cn(
                            'p-6 text-center bg-white/5 border border-white/10 rounded-xl cursor-pointer transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2',
                        )}
                        >
                        <Icon className="h-10 w-10 mx-auto text-primary mb-3" />
                        <h3 className="font-semibold text-lg text-white">
                            {role}
                        </h3>
                        <p className="text-xs text-white/60 mt-1">
                            {description}
                        </p>
                        </Card>
                    ))}
                    </div>
                </div>
            ) : (
                 <div className="space-y-6 animate-fade-in max-w-md mx-auto">
                    <h2 className="text-2xl font-semibold text-white">Enter as {selectedRole}</h2>
                    
                    {usersByRole[selectedRole] && usersByRole[selectedRole].length > 0 && (
                      <>
                        <p className="text-white/60">Select an existing user to enter{canCreateNewUser && ", or create a new one"}
                        .</p>
                        <div className="flex flex-wrap justify-center gap-3">
                          {usersByRole[selectedRole].map(u => (
                              <Button 
                                  key={u.id}
                                  variant={selectedName === u.name ? 'default' : 'outline'}
                                  onClick={() => handleUserSelect(u.name)}
                                  className={cn("text-md px-5 py-2 border-white/20 bg-white/10 text-white hover:bg-white/20", {
                                      "bg-primary text-primary-foreground hover:bg-primary/90": selectedName === u.name
                                  })}
                              >
                                  {u.name}
                              </Button>
                          ))}
                        </div>
                         {canCreateNewUser && (
                           <div className="flex items-center gap-2">
                              <hr className="flex-grow border-white/20"/>
                              <span className="text-white/60 text-sm">OR</span>
                              <hr className="flex-grow border-white/20"/>
                          </div>
                         )}
                      </>
                    )}
                    
                    {canCreateNewUser && (
                       <Input 
                        type="text"
                        placeholder={`Enter name for new ${selectedRole}`}
                        value={newName}
                        onChange={e => {
                          setNewName(e.target.value);
                          setSelectedName('');
                        }}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/40 h-12 text-center text-lg"
                      />
                    )}
                    
                    <div className="pt-4">
                        <Button
                            onClick={handleEnter}
                            className="w-full h-16 text-xl font-bold bg-gradient-to-r from-primary to-green-400 text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105"
                            disabled={isEntering || !nameToEnter}
                        >
                            {isEntering ? 'Entering...' : `Enter as ${nameToEnter}`}
                        </Button>
                         <Button
                            variant="link"
                            onClick={() => setSelectedRole(null)}
                            className="mt-4 text-white/70"
                            disabled={isEntering}
                        >
                            Choose a different role
                        </Button>
                    </div>
                </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
