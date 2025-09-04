import { format, parseISO } from "date-fns";

import { AgendaEventCard } from "./agenda-event-card";

import type { IEvent } from "../../interfaces";

interface IProps {
  date: Date;
  events: IEvent[];
  multiDayEvents: IEvent[];
}

export function AgendaDayGroup({ date, events, multiDayEvents }: IProps) {
  // Validate inputs and provide fallbacks
  const validEvents = events?.filter(event => event && event.id && event.startDate) || [];
  const validMultiDayEvents = multiDayEvents?.filter(event => event && event.id && event.startDate) || [];
  
  const allEvents = [...validEvents, ...validMultiDayEvents];
  
  // Sort events by start date, handling potential invalid dates
  const sortedEvents = allEvents.sort((a, b) => {
    try {
      const dateA = parseISO(a.startDate);
      const dateB = parseISO(b.startDate);
      return dateA.getTime() - dateB.getTime();
    } catch (error) {
      console.error("Error sorting events:", error);
      // If date parsing fails, keep original order
      return 0;
    }
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
          {format(date, "d")}
        </div>
        <div>
          <p className="text-sm font-medium">{format(date, "EEEE")}</p>
          <p className="text-xs text-muted-foreground">{format(date, "MMMM yyyy")}</p>
        </div>
      </div>

      <div className="space-y-2">
        {sortedEvents.map(event => (
          <AgendaEventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
} 