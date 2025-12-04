'use server';

import { PrismaClient } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { getSession } from 'next-auth/react';
import * as bcrypt from 'bcrypt';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getServerSession } from 'next-auth';

const prisma = new PrismaClient();

export async function clockIn() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { error: 'User not authenticated' };
  }

  const userId = Number(session.user.id);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    await prisma.attendance.upsert({
      where: { userId_date: { userId, date: today } },
      update: { clockIn: new Date() },
      create: {
        userId,
        date: today,
        clockIn: new Date(),
      },
    });
    revalidatePath('/'); // Revalidate the homepage to show new status
    return { success: true };
  } catch (error) {
    return { error: 'Database error' };
  }
}

export async function clockOut() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { error: 'User not authenticated' };
  }

  const userId = Number(session.user.id);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    const attendance = await prisma.attendance.findUnique({
      where: { userId_date: { userId, date: today } },
    });

    if (!attendance || !attendance.clockIn) {
      return { error: 'You have not clocked in today.' };
    }

    await prisma.attendance.update({
      where: { id: attendance.id },
      data: { clockOut: new Date() },
    });
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Database error' };
  }
}

export async function registerLeave(
  startDate: Date,
  endDate: Date,
  reason?: string
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { error: 'User not authenticated' };
  }

  if (!startDate || !endDate) {
    return { error: 'Start date and end date are required.' };
  }
  
  const today = new Date();
  today.setHours(0,0,0,0);
  if (startDate < today) {
    return { error: 'Cannot register leave for past dates.' };
  }

  const userId = Number(session.user.id);

  try {
    await prisma.leaveSchedule.create({
      data: {
        userId,
        startDate,
        endDate,
        reason,
      },
    });
    revalidatePath('/');
    return { success: true, message: 'Leave registered successfully!' };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to register leave.' };
  }
}

export async function updateCompanySettings(startTime: string, endTime: string) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return { error: 'You are not authorized to perform this action.' };
  }
  
  try {
    await prisma.companySetting.upsert({
      where: { id: 1 },
      update: { startWorkTime: startTime, endWorkTime: endTime },
      create: { id: 1, startWorkTime: startTime, endWorkTime: endTime },
    });
    revalidatePath('/admin/settings');
    return { success: true, message: 'Settings updated successfully!' };
  } catch (error) {
    return { error: 'Failed to update settings.' };
  }
}

export async function createUser(formData: FormData) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return { error: 'You are not authorized to perform this action.' };
  }

  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const role = formData.get('role') as string;
  const teamId = formData.get('teamId') as string;

  if (!name || !email || !password || !role) {
    return { error: 'Missing required fields.' };
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return { error: 'User with this email already exists.' };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        teamId: teamId ? Number(teamId) : null,
      },
    });

    revalidatePath('/admin/users');
    return { success: true, message: 'User created successfully.' };
  } catch (error) {
    return { error: 'Failed to create user.' };
  }
}

export async function updateAttendanceRecord(
  id: number,
  clockInTime: string | null,
  clockOutTime: string | null,
  recordDate: Date,
  userId: number
) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return { error: 'You are not authorized to perform this action.' };
  }

  // Convert time strings to Date objects for the specific date
  const parseTime = (timeStr: string | null, date: Date): Date | null => {
    if (!timeStr) return null;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const newDate = new Date(date);
    newDate.setHours(hours, minutes, 0, 0);
    return newDate;
  };

  const newClockIn = parseTime(clockInTime, recordDate);
  const newClockOut = parseTime(clockOutTime, recordDate);

  try {
    await prisma.attendance.update({
      where: { id },
      data: {
        clockIn: newClockIn,
        clockOut: newClockOut,
      },
    });
    revalidatePath(`/admin/report/${userId}`); // Revalidate the user's specific report page
    return { success: true, message: 'Attendance record updated successfully.' };
  } catch (error) {
    console.error('Error updating attendance record:', error);
    return { error: 'Failed to update attendance record.' };
  }
}

import { randomBytes } from 'crypto';

export async function resetPassword(userId: number): Promise<{ success: boolean; newPassword?: string; error?: string }> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'ADMIN') {
    return { success: false, error: 'You are not authorized to perform this action.' };
  }

  try {
    const newPlainPassword = randomBytes(10).toString('base64').slice(0, 10); // Generate a 10-char random string
    const hashedPassword = await bcrypt.hash(newPlainPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    revalidatePath('/admin/users'); // Revalidate the user management page
    return { success: true, newPassword: newPlainPassword };
  } catch (error) {
    console.error('Error resetting password:', error);
    return { success: false, error: 'Failed to reset password.' };
  }
}

