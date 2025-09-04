import { Calendar, Clock, User } from "lucide-react";
import { format, parseISO } from "date-fns";

import { useCalendar } from "../../contexts/calendar-context";

import { cn } from "@/lib/utils";
import { getEventColorClass } from "../../styles/event-colors";

import type { IEvent } from "../../interfaces";

interface IProps {
  event: IEvent;
}

export function AgendaEventCard({ event }: IProps) {
  const { onEventClick } = useCalendar();
  
  // Add error handling for date parsing
  let startTime, endTime, startDate;
  try {
    startTime = format(parseISO(event.startDate), "h:mm a");
    endTime = format(parseISO(event.endDate), "h:mm a");
    startDate = format(parseISO(event.startDate), "MMM d, yyyy");
  } catch (error) {
    console.error("Error parsing event dates:", error);
    startTime = "Invalid time";
    endTime = "Invalid time";
    startDate = "Invalid date";
  }

  // Use shared color system
  const colorClass = getEventColorClass(event.color);

  const handleClick = () => {
    onEventClick?.(event);
  };

  return (
    <div 
      className={cn("rounded-lg border p-3 cursor-pointer hover:opacity-80 transition-opacity", colorClass)}
      onClick={handleClick}
    >
      <div className="space-y-2">
        {/* Removed event title and description - keeping only client, therapist, and timing */}
        <div className="flex flex-wrap gap-4 text-sm">
          {/* Client */}
          <div className="flex items-center gap-1.5">
            <User className="size-3.5" />
            <span className="font-medium">{event.client.name}</span>
          </div>

          {/* Therapist */}
          <div className="flex items-center gap-1.5">
            <User className="size-3.5" />
            <span>{event.therapist.name}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5" />
            <span>{startDate}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5" />
            <span>{startTime} - {endTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AgendaEventCard; 