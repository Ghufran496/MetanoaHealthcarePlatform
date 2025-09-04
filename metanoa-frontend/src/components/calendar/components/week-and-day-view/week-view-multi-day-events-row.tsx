import { startOfWeek, addDays, format, parseISO, isSameDay, isWithinInterval } from "date-fns";

import { useCalendar } from "../../contexts/calendar-context";

import { cn } from "@/lib/utils";

import type { IEvent } from "../../interfaces";

interface IProps {
  selectedDate: Date;
  multiDayEvents: IEvent[];
}

export function WeekViewMultiDayEventsRow({ selectedDate, multiDayEvents }: IProps) {
  const { onEventClick } = useCalendar();
  const weekStart = startOfWeek(selectedDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const weekEvents = multiDayEvents.filter(event => {
    const eventStart = parseISO(event.startDate);
    const eventEnd = parseISO(event.endDate);
    const weekEnd = addDays(weekStart, 6);

    return isWithinInterval(eventStart, { start: weekStart, end: weekEnd }) ||
           isWithinInterval(eventEnd, { start: weekStart, end: weekEnd }) ||
           (eventStart <= weekStart && eventEnd >= weekEnd);
  });

  if (weekEvents.length === 0) return null;

  const handleEventClick = (event: IEvent) => {
    onEventClick?.(event);
  };

  return (
    <div className="border-b bg-muted/30">
      <div className="flex">
        <div className="w-18"></div>
        <div className="grid flex-1 grid-cols-7 divide-x border-l">
          {weekDays.map((day, dayIndex) => {
            const dayEvents = weekEvents.filter(event => {
              const eventStart = parseISO(event.startDate);
              const eventEnd = parseISO(event.endDate);
              return isWithinInterval(day, { start: eventStart, end: eventEnd });
            });

            return (
              <div key={dayIndex} className="min-h-[32px] p-1">
                {dayEvents.map(event => (
                  <div
                    key={event.id}
                    className={cn(
                      "mb-1 rounded px-2 py-1 text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity",
                      {
                        "bg-blue-100 text-blue-900": event.color === "blue",
                        "bg-green-100 text-green-900": event.color === "green",
                        "bg-red-100 text-red-900": event.color === "red",
                        "bg-yellow-100 text-yellow-900": event.color === "yellow",
                        "bg-purple-100 text-purple-900": event.color === "purple",
                        "bg-orange-100 text-orange-900": event.color === "orange",
                        "bg-gray-100 text-gray-900": event.color === "gray",
                      }
                    )}
                    onClick={() => handleEventClick(event)}
                  >
                    {event.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 