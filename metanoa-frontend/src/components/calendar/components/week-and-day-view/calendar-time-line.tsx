import { useEffect, useState } from "react";
import { differenceInMinutes } from "date-fns";

interface IProps {
  firstVisibleHour: number;
  lastVisibleHour: number;
}

export function CalendarTimeline({ firstVisibleHour, lastVisibleHour }: IProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const now = new Date();
  const dayStart = new Date(now.setHours(0, 0, 0, 0));
  const minutesSinceMidnight = differenceInMinutes(now, dayStart);

  const visibleStartMinutes = firstVisibleHour * 60;
  const visibleEndMinutes = lastVisibleHour * 60;
  const visibleRangeMinutes = visibleEndMinutes - visibleStartMinutes;

  const top = ((minutesSinceMidnight - visibleStartMinutes) / visibleRangeMinutes) * 100;

  // Only show timeline if current time is within visible hours
  if (minutesSinceMidnight < visibleStartMinutes || minutesSinceMidnight > visibleEndMinutes) {
    return null;
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 z-10" style={{ top: `${top}%` }}>
      <div className="flex items-center">
        <div className="h-px flex-1 bg-red-500"></div>
        <div className="size-2 rounded-full bg-red-500"></div>
      </div>
    </div>
  );
} 