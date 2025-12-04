'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DatePickerWithRange } from './DatePickerWithRange';
import { DateRange } from 'react-day-picker';
import { useState, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { addDays, format } from 'date-fns';
import { Button } from '@/components/ui/button'; // Import Button

type ReportData = {
  userId: number;
  name: string;
  totalAbsentDays: number;
  totalLateMinutes: number;
  totalEarlyLeaveMinutes: number;
};

export function ReportTable({ data }: { data: ReportData[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [date, setDate] = useState<DateRange | undefined>({
    from: searchParams.get('from') ? new Date(searchParams.get('from') as string) : addDays(new Date(), -30),
    to: searchParams.get('to') ? new Date(searchParams.get('to') as string) : new Date(),
  });

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (date?.from) {
      params.set('from', format(date.from, 'yyyy-MM-dd'));
    }
    if (date?.to) {
      params.set('to', format(date.to, 'yyyy-MM-dd'));
    }
    router.replace(`${pathname}?${params.toString()}`);
  }, [date, pathname, router, searchParams]);

  const handleEditClick = (userId: number) => {
    const params = new URLSearchParams();
    if (date?.from) {
      params.set('from', format(date.from, 'yyyy-MM-dd'));
    }
    if (date?.to) {
      params.set('to', format(date.to, 'yyyy-MM-dd'));
    }
    router.push(`/admin/report/${userId}?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <DatePickerWithRange onDateChange={setDate} />
        {/* TODO: Add other filters like team/user */}
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Absent Days</TableHead>
              <TableHead>Total Late (minutes)</TableHead>
              <TableHead>Total Early Leave (minutes)</TableHead>
              <TableHead>Actions</TableHead>{/* New TableHead */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.userId}>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.totalAbsentDays}</TableCell>
                <TableCell>{row.totalLateMinutes}</TableCell>
                <TableCell>{row.totalEarlyLeaveMinutes}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(row.userId)}>
                    Edit Records
                  </Button>
                </TableCell>{/* New TableCell */}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
