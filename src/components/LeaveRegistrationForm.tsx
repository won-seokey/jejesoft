'use client';

import { useState, useTransition } from 'react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { DatePickerWithRange } from './DatePickerWithRange';
import { DateRange } from 'react-day-picker';
import { registerLeave } from '@/lib/actions';

export default function LeaveRegistrationForm() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);

    if (!dateRange?.from || !dateRange?.to) {
      setError('Please select a valid date range.');
      return;
    }

    startTransition(async () => {
      const result = await registerLeave(dateRange.from, dateRange.to, reason);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(result.message || 'Success!');
        setOpen(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Register Leave</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Register Leave Schedule</DialogTitle>
          <DialogDescription>
            Select the start and end date of your leave. Registration is allowed up to 3 days in advance.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">
              Date Range
            </Label>
            <div className="col-span-3">
              <DatePickerWithRange onDateChange={setDateRange} />
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="reason" className="text-right">
              Reason
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="col-span-3"
              placeholder="Optional: reason for leave"
            />
          </div>
          {error && <p className="text-red-500 text-sm col-span-4">{error}</p>}
          {success && <p className="text-green-500 text-sm col-span-4">{success}</p>}
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSubmit} disabled={isPending}>
            {isPending ? 'Submitting...' : 'Submit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
