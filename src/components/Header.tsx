'use client';

import { useSession, signOut } from 'next-auth/react';
import { Button } from './ui/button';

export default function Header() {
  const { data: session } = useSession();

  return (
    <header className="flex justify-between items-center p-4 bg-white border-b">
      <h1 className="text-xl font-bold">Dashboard</h1>
      <div className="flex items-center gap-4">
        <span>Welcome, {session?.user?.name}</span>
        <Button variant="outline" onClick={() => signOut()}>
          Logout
        </Button>
      </div>
    </header>
  );
}
