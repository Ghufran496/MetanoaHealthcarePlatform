import { format, parseISO } from "date-fns";

import { cn } from "@/lib/utils";
import { getEventColorClass, eventCardBaseClasses } from "../../styles/event-colors";
import { useCalendar } from "../../contexts/calendar-context";

import type { IEvent } from "../../interfaces";

interface IProps {
  event: IEvent;
}

export function EventBlock({ event }: IProps) {
  const { onEventClick } = useCalendar();
  const startTime = format(parseISO(event.startDate), "h:mm a");
  const endTime = format(parseISO(event.endDate), "h:mm a");

  const colorClass = getEventColorClass(event.color);

  const handleClick = () => {
    onEventClick?.(event);
  };

  return (
    <div 
      className={cn(eventCardBaseClasses, colorClass, "cursor-pointer hover:opacity-80 transition-opacity")}
      onClick={handleClick}
    >
      <div className="flex h-full flex-col">
        {/* Removed event title - keeping only client, therapist, and timing */}
        
        {/* Client and Therapist info */}
        <div className="space-y-0.5">
          <div className="text-xs opacity-90">
            <span className="truncate font-medium">{event.client.name}</span>
          </div>
          <div className="text-xs opacity-90">
            <span className="truncate">{event.therapist.name}</span>
          </div>
        </div>

        {/* Removed description */}

        <div className="mt-auto text-xs opacity-90">
          {startTime} - {endTime}
        </div>
      </div>
    </div>
  );
} 