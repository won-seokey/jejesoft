import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

const prisma = new PrismaClient();

export async function getAttendanceStatus() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { hasClockedIn: false, hasClockedOut: false };
  }

  const userId = Number(session.user.id);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendance = await prisma.attendance.findUnique({
    where: { userId_date: { userId, date: today } },
  });

  return {
    hasClockedIn: !!attendance?.clockIn,
    hasClockedOut: !!attendance?.clockOut,
  };
}

export async function getTeamStatus() {
  const users = await prisma.user.findMany({
    include: {
      attendances: {
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      },
    },
  });

  const working = users.filter(
    (user) => user.attendances.length > 0 && !user.attendances[0].clockOut
  );
  const away = users.filter(
    (user) => user.attendances.length === 0 || !!user.attendances[0].clockOut
  );

  return { working, away };
}

export async function getLeaveSchedules() {
  const schedules = await prisma.leaveSchedule.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
  return schedules;
}

export async function getCompanySettings() {
  const settings = await prisma.companySetting.findUnique({
    where: { id: 1 },
  });
  return settings || { startWorkTime: '09:00', endWorkTime: '18:00' };
}

// Function to parse HH:MM string to minutes from midnight
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export async function getAttendanceReport(from: Date, to: Date) {
  const users = await prisma.user.findMany({
    include: {
      attendances: {
        where: {
          date: {
            gte: from,
            lte: to,
          },
        },
      },
    },
  });

  const settings = await getCompanySettings();
  const startWorkMinutes = timeToMinutes(settings.startWorkTime);
  const endWorkMinutes = timeToMinutes(settings.endWorkTime);

  const report = users.map((user) => {
    let totalAbsentDays = 0;
    let totalLateMinutes = 0;
    let totalEarlyLeaveMinutes = 0;

    // Iterate through each day in the date range
    for (let day = new Date(from); day <= to; day.setDate(day.getDate() + 1)) {
      const dayOfWeek = day.getDay();
      // Skip weekends (Saturday=6, Sunday=0)
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        continue;
      }
      
      const attendance = user.attendances.find(
        (a) => a.date.toDateString() === day.toDateString()
      );

      if (!attendance || !attendance.clockIn) {
        totalAbsentDays++;
      } else {
        // Calculate late minutes
        if (attendance.clockIn) {
          const clockInMinutes = attendance.clockIn.getHours() * 60 + attendance.clockIn.getMinutes();
          if (clockInMinutes > startWorkMinutes) {
            totalLateMinutes += clockInMinutes - startWorkMinutes;
          }
        }

        // Calculate early leave minutes
        if (attendance.clockOut) {
          const clockOutMinutes = attendance.clockOut.getHours() * 60 + attendance.clockOut.getMinutes();
          if (clockOutMinutes < endWorkMinutes) {
            totalEarlyLeaveMinutes += endWorkMinutes - clockOutMinutes;
          }
        }
      }
    }

    return {
      userId: user.id,
      name: user.name,
      totalAbsentDays,
      totalLateMinutes,
      totalEarlyLeaveMinutes,
    };
  });

  return report;
}

export async function getAttendanceRecordsForUserAndRange(userId: number, from: Date, to: Date) {
  const userAttendance = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      attendances: {
        where: {
          date: {
            gte: from,
            lte: to,
          },
        },
        orderBy: {
          date: 'asc',
        },
      },
    },
  });

  return userAttendance;
}

export async function getTeams() {
  const teams = await prisma.team.findMany();
  return teams;
}

export async function getAllUsers() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      team: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });
  return users;
}
