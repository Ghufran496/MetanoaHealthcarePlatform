import { format, parseISO, isSameDay } from "date-fns";

import { EventBlock } from "./event-block";

import type { IEvent } from "../../interfaces";

interface IProps {
  selectedDate: Date;
  multiDayEvents: IEvent[];
}

export function DayViewMultiDayEventsRow({ selectedDate, multiDayEvents }: IProps) {
  const dayMultiDayEvents = multiDayEvents.filter(event => {
    const eventStart = parseISO(event.startDate);
    const eventEnd = parseISO(event.endDate);
    
    return (
      isSameDay(eventStart, selectedDate) ||
      isSameDay(eventEnd, selectedDate) ||
      (eventStart < selectedDate && eventEnd > selectedDate)
    );
  });

  if (dayMultiDayEvents.length === 0) return null;

  return (
    <div className="border-b bg-muted/30 p-2">
      <div className="flex flex-wrap gap-1">
        {dayMultiDayEvents.map(event => (
          <div key={event.id} className="w-48">
            <EventBlock event={event} />
          </div>
        ))}
      </div>
    </div>
  );
} 