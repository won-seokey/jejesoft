import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import LeaveRegistrationForm from './LeaveRegistrationForm';
import { SharedCalendar } from './SharedCalendar';
import { getLeaveSchedules } from '@/lib/data';

export default async function CalendarArea() {
  const schedules = await getLeaveSchedules();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Team Leave Schedule</CardTitle>
        <LeaveRegistrationForm />
      </CardHeader>
      <CardContent>
        <SharedCalendar schedules={schedules} />
      </CardContent>
    </Card>
  );
}
