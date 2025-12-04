'use client';

import { UserRegistrationForm } from '@/components/UserRegistrationForm';
import { getAllUsers } from '@/lib/data';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { resetPassword } from '@/lib/actions';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  team: { name: string } | null;
}

// Client component for the Reset Password button
function ResetPasswordButton({ userId }: { userId: number }) {
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleReset = async () => {
    setIsLoading(true);
    setError(null);
    setNewPassword(null);
    const result = await resetPassword(userId);
    if (result.success && result.newPassword) {
      setNewPassword(result.newPassword);
    } else {
      setError(result.error || 'Failed to reset password.');
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col items-start space-y-1">
      <Button variant="outline" size="sm" onClick={handleReset} disabled={isLoading}>
        {isLoading ? 'Resetting...' : 'Reset Password'}
      </Button>
      {newPassword && (
        <p className="text-sm text-green-600">New Password: <strong>{newPassword}</strong></p>
      )}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

export default async function AdminUsersPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    redirect('/api/auth/signin?callbackUrl=/admin/users');
  }

  const users = await getAllUsers();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Admin: User Management</h1>
      <p className="mt-4">Welcome, {session?.user?.name}!</p>
      <p>Your role is: {session?.user?.role}</p>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Register New Employee</h2>
        <UserRegistrationForm />
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Existing Users</h2>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Team</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>{user.team?.name || 'N/A'}</TableCell>
                  <TableCell>
                    <ResetPasswordButton userId={user.id} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
