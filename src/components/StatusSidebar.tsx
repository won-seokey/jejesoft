import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import ClockInOut from './ClockInOut';
import { getAttendanceStatus, getTeamStatus } from '@/lib/data';

function formatTime(date: Date | null | undefined) {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default async function StatusSidebar() {
  const userStatus = await getAttendanceStatus();
  const teamStatus = await getTeamStatus();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Clock In / Out</CardTitle>
      </CardHeader>
      <CardContent>
        <ClockInOut status={userStatus} />
        <div className="mt-6 space-y-4">
          <div>
            <h3 className="font-semibold">Working ({teamStatus.working.length})</h3>
            <ul className="mt-2 space-y-2">
              {teamStatus.working.map((user) => (
                <li key={user.id} className="p-2 bg-green-100 rounded-md text-sm">
                  {user.name} ({formatTime(user.attendances[0]?.clockIn)})
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Away/Off ({teamStatus.away.length})</h3>
            <ul className="mt-2 space-y-2">
              {teamStatus.away.map((user) => (
                <li key={user.id} className="p-2 bg-gray-100 rounded-md text-sm">
                  {user.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
