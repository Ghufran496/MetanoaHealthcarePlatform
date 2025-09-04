import { useMemo } from "react";
import { format, isSameDay, parseISO, startOfDay, endOfDay } from "date-fns";

import { cn } from "@/lib/utils";
import { getEventColorClass, eventCardBaseClasses } from "../../styles/event-colors";
import { useCalendar } from "../../contexts/calendar-context";

import { DraggableEvent } from "../dnd/draggable-event";

import type { IEvent, TEventColor } from "../../interfaces";

interface IProps {
  event: IEvent & { position: number; isMultiDay: boolean };
  cellDate: Date;
  className?: string;
}

export function MonthEventBadge({ event, cellDate, className }: IProps) {
  const { onEventClick } = useCalendar();
  const eventStart = parseISO(event.startDate);
  const eventEnd = parseISO(event.endDate);
  
  const isStart = isSameDay(eventStart, cellDate);
  const isEnd = isSameDay(eventEnd, cellDate);
  const isMultiDay = event.isMultiDay;

  const badgeContent = useMemo(() => {
    if (isMultiDay) {
      if (isStart) {
        return format(eventStart, "MMM d");
      } else if (isEnd) {
        return format(eventEnd, "MMM d");
      } else {
        return "";
      }
    }
    return format(eventStart, "h:mm a");
  }, [eventStart, eventEnd, isStart, isEnd, isMultiDay]);

  const badgeStyle = useMemo(() => {
    if (isMultiDay) {
      if (isStart) {
        return "rounded-l-md border-l";
      } else if (isEnd) {
        return "rounded-r-md border-r";
      } else {
        return "border-l border-r";
      }
    }
    return "rounded-md";
  }, [isStart, isEnd, isMultiDay]);

  const colorClass = getEventColorClass(event.color);

  const handleClick = () => {
    onEventClick?.(event);
  };

  return (
    <DraggableEvent event={event}>
      <div
        className={cn(
          eventCardBaseClasses,
          colorClass,
          badgeStyle,
          "h-6 px-2 text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity",
          className
        )}
        onClick={handleClick}
      >
        {badgeContent && (
          <span className="truncate">{badgeContent}</span>
        )}
      </div>
    </DraggableEvent>
  );
} 