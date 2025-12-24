'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Blocks } from 'lucide-react';
import type { UserRole } from '@/lib/types';

const roles: UserRole[] = ['Admin', 'Donor', 'Beneficiary', 'Relief Partner', 'Public Observer'];

export default function EntryPage() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Beneficiary');
  const { user, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      const path = user.role === 'Relief Partner' ? 'partner' : user.role.toLowerCase();
      router.push(`/${path}`);
    }
  }, [user, router]);

  const handleEnter = () => {
    if (name.trim() && role) {
      login(name.trim(), role);
    }
  };

  // Prevent rendering the form if the user is already logged in and redirection is in progress
  if (user) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Blocks className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">ReliefChain</CardTitle>
          <CardDescription>Transparent Disaster Relief</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-select">Select Your Role</Label>
              <Select
                onValueChange={(value: UserRole) => setRole(value)}
                defaultValue={role}
              >
                <SelectTrigger id="role-select" className="w-full">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleEnter} className="w-full" disabled={!name.trim()}>
              Enter ReliefChain
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
