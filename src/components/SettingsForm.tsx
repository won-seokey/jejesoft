'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { updateCompanySettings } from '@/lib/actions';
import { CompanySetting } from '@prisma/client';

export function SettingsForm({ settings }: { settings: CompanySetting }) {
  const [startTime, setStartTime] = useState(settings.startWorkTime);
  const [endTime, setEndTime] = useState(settings.endWorkTime);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setMessage('');
    setError('');
    startTransition(async () => {
      const result = await updateCompanySettings(startTime, endTime);
      if (result.error) {
        setError(result.error);
      } else {
        setMessage(result.message || 'Settings saved!');
      }
    });
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Company Settings</CardTitle>
        <CardDescription>Set the company-wide default work hours.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="start-time">Default Start Time</Label>
          <Input
            id="start-time"
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end-time">Default End Time</Label>
          <Input
            id="end-time"
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {message && <p className="text-green-500 text-sm">{message}</p>}
        <Button onClick={handleSubmit} disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </CardContent>
    </Card>
  );
}
