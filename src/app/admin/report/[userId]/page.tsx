import { getAttendanceRecordsForUserAndRange } from '@/lib/data';
import { format, parseISO } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { updateAttendanceRecord } from '@/lib/actions';
import { revalidatePath } from 'next/cache';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';

interface UserAttendancePageProps {
  params: { userId: string };
  searchParams: { from?: string; to?: string };
}

export default async function UserAttendancePage({ params, searchParams }: UserAttendancePageProps) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    redirect('/api/auth/signin?callbackUrl=/admin/report');
  }

  const userId = Number(params.userId);
  const from = searchParams.from ? parseISO(searchParams.from) : new Date(new Date().setDate(new Date().getDate() - 30));
  const to = searchParams.to ? parseISO(searchParams.to) : new Date();

  const userAttendanceData = await getAttendanceRecordsForUserAndRange(userId, from, to);

  if (!userAttendanceData) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold">User Not Found</h1>
        <p>No attendance data found for this user.</p>
      </div>
    );
  }

  const handleUpdate = async (formData: FormData) => {
    'use server';
    const id = Number(formData.get('id'));
    const clockIn = formData.get('clockIn') as string | null;
    const clockOut = formData.get('clockOut') as string | null;
    const recordDateString = formData.get('recordDate') as string;
    const recordDate = parseISO(recordDateString);

    const result = await updateAttendanceRecord(id, clockIn, clockOut, recordDate, userId);

    if (result.error) {
      console.error(result.error);
      // In a real app, you'd show a toast or error message on the client
    } else {
      revalidatePath(`/admin/report/${userId}`);
    }
  };


  return (
    <div className="p-8">
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records for {userAttendanceData.name}</CardTitle>
          <CardDescription>
            Email: {userAttendanceData.email} | Dates: {format(from, 'PPP')} - {format(to, 'PPP')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Clock Out</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userAttendanceData.attendances.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No attendance records found for this period.
                    </TableCell>
                  </TableRow>
                ) : (
                  userAttendanceData.attendances.map((attendance) => (
                    <TableRow key={attendance.id}>
                      <TableCell>{format(attendance.date, 'PPP')}</TableCell>
                      <TableCell>
                        <form action={handleUpdate} className="flex items-center gap-2">
                          <input type="hidden" name="id" value={attendance.id} />
                          <input type="hidden" name="recordDate" value={attendance.date.toISOString()} />
                          <Input
                            type="time"
                            name="clockIn"
                            defaultValue={attendance.clockIn ? format(attendance.clockIn, 'HH:mm') : ''}
                            className="w-32"
                          />
                           <Input
                            type="time"
                            name="clockOut"
                            defaultValue={attendance.clockOut ? format(attendance.clockOut, 'HH:mm') : ''}
                            className="w-32"
                          />
                          <Button type="submit" size="sm">Save</Button>
                        </form>
                      </TableCell>
                      <TableCell>
                        {/* The clock out input is part of the same form as clock in */}
                      </TableCell>
                      <TableCell>
                        {/* Additional actions like delete could go here */}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
