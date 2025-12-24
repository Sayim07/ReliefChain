'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/lib/types';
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
import { Blocks } from 'lucide-react';

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<UserRole>('Standard');
  const { login } = useAuth();

  const handleLogin = () => {
    login(selectedRole);
  };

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
              <label
                htmlFor="role-select"
                className="text-sm font-medium text-muted-foreground"
              >
                Select a role to sign in
              </label>
              <Select
                onValueChange={(value: UserRole) => setSelectedRole(value)}
                defaultValue={selectedRole}
              >
                <SelectTrigger id="role-select" className="w-full">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Admin</SelectItem>
                  <SelectItem value="Public Auditor">Public Auditor</SelectItem>
                  <SelectItem value="Standard">Standard User</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleLogin} className="w-full">
              Sign In
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
