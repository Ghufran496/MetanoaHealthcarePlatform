import { Calendar, Clock, User } from "lucide-react";
import { parseISO, areIntervalsOverlapping, format } from "date-fns";
import { useTranslation } from "react-i18next";

import { useCalendar } from "../../contexts/calendar-context";

import { Calendar as SingleCalendar } from "@/components/ui/calendar";

import { EventBlock } from "./event-block";
import { CalendarTimeline } from "./calendar-time-line";
import { DayViewMultiDayEventsRow } from "./day-view-multi-day-events-row";

import { cn } from "@/lib/utils";
import { groupEvents, getEventBlockStyle, isWorkingHour, getCurrentEvents, getVisibleHours, getEventsForDate } from "../../helpers";

import type { IEvent } from "../../interfaces";

interface IProps {
  singleDayEvents: IEvent[];
  multiDayEvents: IEvent[];
}

export function CalendarDayView({ singleDayEvents, multiDayEvents }: IProps) {

  

  const { t } = useTranslation();
  const { selectedDate, setSelectedDate, users, visibleHours, workingHours, onEventClick } = useCalendar();


  const { hours, earliestEventHour, latestEventHour } = getVisibleHours(visibleHours, singleDayEvents);

  const currentEvents = getCurrentEvents(singleDayEvents);

  const dayEvents = getEventsForDate(selectedDate, singleDayEvents);

  const groupedEvents = groupEvents(dayEvents);

  const handleEventClick = (event: IEvent) => {
    onEventClick?.(event);
  };

  return (
    <div className="flex">
      <div className="flex flex-1 flex-col">
        <div>
          <DayViewMultiDayEventsRow selectedDate={selectedDate} multiDayEvents={multiDayEvents} />

          {/* Day header */}
          <div className="relative z-20 flex border-b">
            <div className="w-18"></div>
            <span className="flex-1 border-l py-2 text-center text-xs font-medium text-muted-foreground">
              {format(selectedDate, "EE")} <span className="font-semibold text-foreground">{format(selectedDate, "d")}</span>
            </span>
          </div>
        </div>

        <div className="flex">
          {/* Hours column */}
          <div className="relative w-18">
            {hours.map((hour, index) => (
              <div key={hour} className="relative" style={{ height: "96px" }}>
                <div className="absolute -top-3 right-2 flex h-6 items-center">
                  {index !== 0 && <span className="text-xs text-muted-foreground">{format(new Date().setHours(hour, 0, 0, 0), "hh a")}</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Day grid */}
          <div className="relative flex-1 border-l">
            <div className="relative">
              {hours.map((hour, index) => {
                const isDisabled = !isWorkingHour(selectedDate, hour, workingHours);

                                    return (
                      <div key={hour} className={cn("relative", isDisabled && "bg-gray-50")} style={{ height: "96px" }}>
                    {index !== 0 && <div className="pointer-events-none absolute inset-x-0 top-0 border-b"></div>}

                    <div className="absolute inset-x-0 top-0 h-[24px] cursor-pointer transition-colors hover:bg-accent" />

                    <div className="absolute inset-x-0 top-[24px] h-[24px] cursor-pointer transition-colors hover:bg-accent" />

                    <div className="pointer-events-none absolute inset-x-0 top-1/2 border-b border-dashed"></div>

                    <div className="absolute inset-x-0 top-[48px] h-[24px] cursor-pointer transition-colors hover:bg-accent" />

                    <div className="absolute inset-x-0 top-[72px] h-[24px] cursor-pointer transition-colors hover:bg-accent" />
                  </div>
                );
              })}

              {groupedEvents.map((group, groupIndex) =>
                group.map(event => {
                  let style = getEventBlockStyle(event, selectedDate, groupIndex, groupedEvents.length, { from: earliestEventHour, to: latestEventHour });
                  const hasOverlap = groupedEvents.some(
                    (otherGroup, otherIndex) =>
                      otherIndex !== groupIndex &&
                      otherGroup.some(otherEvent =>
                        areIntervalsOverlapping(
                          { start: parseISO(event.startDate), end: parseISO(event.endDate) },
                          { start: parseISO(otherEvent.startDate), end: parseISO(otherEvent.endDate) }
                        )
                      )
                  );

                  if (!hasOverlap) style = { ...style, width: "100%", left: "0%" };

                  return (
                    <div key={event.id} className="absolute p-1" style={style}>
                      <EventBlock event={event} />
                    </div>
                  );
                })
              )}
            </div>

            <CalendarTimeline firstVisibleHour={earliestEventHour} lastVisibleHour={latestEventHour} />
          </div>
        </div>
      </div>

      <div className="hidden w-64 divide-y border-l">
        <SingleCalendar className="mx-auto w-fit" mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />

        <div className="flex-1 space-y-3">
          {currentEvents.length > 0 ? (
            <div className="flex items-start gap-2 px-4 pt-4">
              <span className="relative mt-[5px] flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex size-2.5 rounded-full bg-green-600"></span>
              </span>

              <p className="text-sm font-semibold text-foreground">{t('calendar.messages.happening_now')}</p>
            </div>
          ) : (
            <p className="p-4 text-center text-sm italic text-muted-foreground">{t('calendar.messages.no_appointments')}</p>
          )}

          {currentEvents.length > 0 && (
            <div className="px-4">
              <div className="space-y-6 pb-4">
                {currentEvents.map(event => {
                  return (
                    <div 
                      key={event.id} 
                      className="space-y-1.5 cursor-pointer hover:bg-accent p-2 rounded-md transition-colors"
                      onClick={() => handleEventClick(event)}
                    >
                      <p className="line-clamp-2 text-sm font-semibold">{event.title}</p>

                      {/* Client */}
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <User className="size-3.5" />
                        <span className="text-sm font-medium">{event.client.name}</span>
                      </div>

                      {/* Therapist */}
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <User className="size-3.5" />
                        <span className="text-sm">{event.therapist.name}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Calendar className="size-3.5" />
                        <span className="text-sm">{format(new Date(), "MMM d, yyyy")}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="size-3.5" />
                        <span className="text-sm">
                          {format(parseISO(event.startDate), "h:mm a")} - {format(parseISO(event.endDate), "h:mm a")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 