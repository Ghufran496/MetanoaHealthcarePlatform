import { useMemo } from "react";
import { isToday, startOfDay } from "date-fns";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

import { DroppableDayCell } from "../dnd/droppable-day-cell";
import { EventBullet } from "./event-bullet";
import { MonthEventBadge } from "./month-event-badge";
import { EventBlock } from "../week-and-day-view/event-block";

import { getEventsForDateWithPosition } from "../../helpers";

import type { ICalendarCell, IEvent, IEventWithPosition } from "../../interfaces";

interface IProps {
  cell: ICalendarCell;
  events: IEvent[];
  eventPositions: Record<string, number>;
}

const MAX_VISIBLE_EVENTS = 3;

export function DayCell({ cell, events, eventPositions }: IProps) {
  const { t } = useTranslation();
  const { day, currentMonth, date } = cell;

  const cellEvents = useMemo(() => {
    const eventsForDate = getEventsForDateWithPosition(date, events, eventPositions);
    return eventsForDate;
  }, [date, events, eventPositions]);
  
  const isSunday = date.getDay() === 0;

  return (
    <DroppableDayCell cell={cell}>
      <div className={cn("flex h-full flex-col gap-1 py-1.5 lg:py-2 min-h-[120px]")}>
        <span
          className={cn(
            "h-6 px-1 text-xs font-semibold lg:px-2",
            !currentMonth && "opacity-20",
            isToday(date) && "flex w-6 translate-x-1 items-center justify-center rounded-full bg-primary px-0 font-bold text-primary-foreground"
          )}
        >
          {day}
        </span>

        <div className={cn("flex gap-1 px-2 lg:flex-col lg:gap-2 lg:px-0", !currentMonth && "opacity-50")}>
          {[0, 1, 2].map(position => {
            const event = cellEvents.find(e => e.position === position);
            const eventKey = event ? `event-${event.id}-${position}` : `empty-${position}`;

            return (
              <div key={eventKey} className="lg:flex-1">
                {event && (
                  <>
                    <EventBullet className="sm:hidden" color={event.color} />
                    <div className="p-1">
                      <EventBlock event={event} />
                    </div>
                  </>
                )}
              </div>
            );
          })}
          
          {/* Render events with position -1 (unassigned positions) */}
          {cellEvents.filter(e => e.position === -1).map((event, index) => (
            <div key={`unassigned-${event.id}-${index}`} className="lg:flex-1">
              <EventBullet className="sm:hidden" color={event.color} />
              <div className="p-1">
                <EventBlock event={event} />
              </div>
            </div>
          ))}
        </div>

        {cellEvents.length > MAX_VISIBLE_EVENTS && (
          <p className={cn("h-4.5 px-1.5 text-xs font-semibold text-muted-foreground", !currentMonth && "opacity-50")}>
            <span className="sm:hidden">+{cellEvents.length - MAX_VISIBLE_EVENTS}</span>
            <span className="hidden sm:inline">+{cellEvents.length - MAX_VISIBLE_EVENTS} {t('calendar.labels.more')}</span>
          </p>
        )}
      </div>
    </DroppableDayCell>
  );
} 