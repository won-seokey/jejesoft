'use client';

import { Calendar } from '@/components/ui/calendar';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useEffect, useState } from 'react';
import { LeaveDetailModal } from './LeaveDetailModal'; // Import the new modal component

type LeaveSchedule = {
  id: number;
  userId: number;
  user: { id: number; name: string; email: string }; // Updated to reflect getLeaveSchedules
  startDate: Date;
  endDate: Date;
  reason: string | null;
  createdAt: Date;
};

function getDatesInRange(startDate: Date, endDate: Date): Date[] {
  const dates = [];
  let currentDate = new Date(startDate);
  currentDate.setHours(0, 0, 0, 0);

  const finalEndDate = new Date(endDate);
  finalEndDate.setHours(0, 0, 0, 0);

  while (currentDate <= finalEndDate) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return dates;
}

export function SharedCalendar({ schedules }: { schedules: LeaveSchedule[] }) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [eventsByDate, setEventsByDate] = useState<Record<string, LeaveSchedule[]>>({}); // Store full schedules
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedApplicants, setSelectedApplicants] = useState<
    { name: string; email: string; reason: string | null }[]
  >([]);

  useEffect(() => {
    const newEventsByDate: Record<string, LeaveSchedule[]> = {};
    schedules.forEach((schedule) => {
      const dates = getDatesInRange(new Date(schedule.startDate), new Date(schedule.endDate));
      dates.forEach((date) => {
        const dateString = date.toISOString().split('T')[0];
        if (!newEventsByDate[dateString]) {
          newEventsByDate[dateString] = [];
        }
        newEventsByDate[dateString].push(schedule);
      });
    });
    setEventsByDate(newEventsByDate);
  }, [schedules]);

  const handleDayClick = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    const daySchedules = eventsByDate[dateString] || [];
    setSelectedDate(date);
    setSelectedApplicants(
      daySchedules.map((s) => ({
        name: s.user.name,
        email: s.user.email,
        reason: s.reason,
      }))
    );
    setIsModalOpen(true);
  };

  return (
    <>
      <Calendar
        numberOfMonths={isDesktop ? 2 : 1}
        className="p-0"
        components={{
          DayContent: ({ date }) => {
            const dateString = date.toISOString().split('T')[0];
            const events = eventsByDate[dateString];
            return (
              <div
                className="relative h-full w-full cursor-pointer"
                onClick={() => handleDayClick(date)}
              >
                <div>{date.getDate()}</div>
                {events && (
                  <div className="absolute bottom-0 w-full text-xs">
                    {events.slice(0, 2).map((event, i) => (
                      <div key={i} className="truncate bg-blue-100 text-blue-800 rounded-sm px-1">
                        {event.user.name}
                      </div>
                    ))}
                    {events.length > 2 && (
                      <div className="text-blue-800 font-bold">
                        + {events.length - 2} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          },
        }}
      />
      <LeaveDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        date={selectedDate}
        applicants={selectedApplicants}
      />
    </>
  );
}

