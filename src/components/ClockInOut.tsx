'use client';

import { clockIn, clockOut } from '@/lib/actions';
import { Button } from './ui/button';
import { useTransition } from 'react';

// This type would ideally be shared from the database/API layer
type AttendanceStatus = {
  hasClockedIn: boolean;
  hasClockedOut: boolean;
};

export default function ClockInOut({ status }: { status: AttendanceStatus }) {
  const [isPending, startTransition] = useTransition();

  const handleClockIn = () => {
    startTransition(async () => {
      await clockIn();
    });
  };

  const handleClockOut = () => {
    startTransition(async () => {
      await clockOut();
    });
  };

  return (
    <div className="flex gap-4 p-4 bg-white rounded-lg border">
      {!status.hasClockedIn && (
        <Button onClick={handleClockIn} disabled={isPending} className="flex-1">
          {isPending ? 'Processing...' : 'Clock In'}
        </Button>
      )}

      {status.hasClockedIn && !status.hasClockedOut && (
        <Button onClick={handleClockOut} disabled={isPending} className="flex-1">
          {isPending ? 'Processing...' : 'Clock Out'}
        </Button>
      )}

      {status.hasClockedIn && status.hasClockedOut && (
        <p className="text-center text-gray-500 w-full">You have completed your day.</p>
      )}
    </div>
  );
}
