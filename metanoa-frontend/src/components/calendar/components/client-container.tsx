"use client";

import { useMemo } from "react";
import { isSameDay, parseISO } from "date-fns";

import { useCalendar } from "../contexts/calendar-context";

import { DndProviderWrapper } from "./dnd/dnd-provider";
import { CalendarHeader } from "./header/calendar-header";

import { CalendarMonthView } from "./month-view/calendar-month-view";
import { CalendarDayView } from "./week-and-day-view/calendar-day-view";
import { CalendarWeekView } from "./week-and-day-view/calendar-week-view";
import { CalendarAgendaView } from "./agenda-view/calendar-agenda-view";

import "../calendar.css";

import type { TCalendarView } from "../interfaces";

interface IProps {
  view: TCalendarView;
  onViewChange?: (view: TCalendarView) => void;
  loading?: boolean;
}

export function ClientContainer({ view, onViewChange, loading = false }: IProps) {
  const { selectedDate, selectedUserId, events, users, createEvent } = useCalendar();



  const filteredEvents = useMemo(() => {
    const filtered = events.filter(event => {
      const isUserMatch = selectedUserId === "all" || event.client.id === selectedUserId;
      return isUserMatch;
    });
    

    
    return filtered;
  }, [selectedUserId, events]);

  const singleDayEvents = filteredEvents.filter(event => {
    const startDate = parseISO(event.startDate);
    const endDate = parseISO(event.endDate);
    return isSameDay(startDate, endDate);
  });

  const multiDayEvents = filteredEvents.filter(event => {
    const startDate = parseISO(event.startDate);
    const endDate = parseISO(event.endDate);
    return !isSameDay(startDate, endDate);
  });



  return (
    <div className="rounded-xl border">
      <CalendarHeader 
        view={view} 
        events={filteredEvents} 
        users={users}
        onViewChange={onViewChange} 
        onEventCreate={createEvent}
      />

      <div className="relative">
        {/* Subtle loading overlay that doesn't replace the content */}
        {/* {loading && (
          <div className="absolute top-2 right-2 z-10">
            <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-md px-2 py-1 text-xs text-muted-foreground border">
              <div className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin"></div>
              Updating...
            </div>
          </div>
        )} */}
        
        <DndProviderWrapper>
          {view === "day" && <CalendarDayView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
          {view === "month" && <CalendarMonthView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
          {view === "week" && <CalendarWeekView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
          {view === "agenda" && <CalendarAgendaView singleDayEvents={singleDayEvents} multiDayEvents={multiDayEvents} />}
        </DndProviderWrapper>
      </div>
    </div>
  );
} 