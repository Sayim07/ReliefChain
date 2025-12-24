'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Blocks,
  Shield,
  HeartHandshake,
  User,
  Store,
  Eye,
} from 'lucide-react';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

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
    icon: User,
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
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isEntering, setIsEntering] = useState(false);
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      let path = user.role.toLowerCase().replace(' ', '-');
       if (path === 'relief-partner') {
        path = 'partner';
      }
       if (path === 'public-observer') {
        path = 'observer';
      }
      router.push(`/${path}`);
    }
  }, [user, router]);

  const handleEnter = () => {
    if (name.trim() && selectedRole) {
      setIsEntering(true);
      setTimeout(() => {
        login(name.trim(), selectedRole);
      }, 1000); // Simulate network delay
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    if (!name.trim()) return;
    setSelectedRole(role);
  };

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

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div className="relative w-full max-w-4xl mx-auto text-center">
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
                <Input
                  id="name"
                  placeholder="Please enter your name to continue"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="max-w-md mx-auto h-12 text-center text-lg bg-white/10 text-white placeholder:text-white/50 border-white/20 focus-visible:ring-primary"
                  disabled={isEntering}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {roles.map(({ role, icon: Icon, description }) => (
                    <Card
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className={cn(
                        'p-6 text-center bg-white/5 border border-white/10 rounded-xl cursor-pointer transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2',
                        !name.trim() && 'opacity-50 cursor-not-allowed'
                      )}
                      aria-disabled={!name.trim()}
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
              <div className="animate-fade-in">
                <p className="text-xl text-white/80 mb-6">
                  Welcome, <span className="font-bold text-white">{name}</span>.
                </p>
                <div className="max-w-md mx-auto">
                  <Button
                    onClick={handleEnter}
                    className="w-full h-16 text-xl font-bold bg-gradient-to-r from-primary to-green-400 text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/50 hover:scale-105"
                    disabled={isEntering}
                  >
                    {isEntering ? 'Entering...' : `Enter as ${selectedRole}`}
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
