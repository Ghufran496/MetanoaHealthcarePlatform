"use client";

import { createContext, useContext, useState, useEffect } from "react";

import type { Dispatch, SetStateAction } from "react";
import type { IEvent, IUser, TBadgeVariant, TVisibleHours, TWorkingHours } from "../interfaces";

interface ICalendarContext {
  selectedDate: Date;
  setSelectedDate: (date: Date | undefined) => void;
  selectedUserId: IUser["id"] | "all";
  setSelectedUserId: (userId: IUser["id"] | "all") => void;
  badgeVariant: TBadgeVariant;
  setBadgeVariant: (variant: TBadgeVariant) => void;
  users: IUser[];
  workingHours: TWorkingHours;
  setWorkingHours: Dispatch<SetStateAction<TWorkingHours>>;
  visibleHours: TVisibleHours;
  setVisibleHours: Dispatch<SetStateAction<TVisibleHours>>;
  events: IEvent[];
  setLocalEvents: Dispatch<SetStateAction<IEvent[]>>;
  createEvent: (event: IEvent) => void;
  onEventClick?: (event: IEvent) => void;
  onDateChange?: (date: Date) => void;
  onUserIdChange?: (userId: IUser["id"] | "all") => void;
}

const CalendarContext = createContext({} as ICalendarContext);

const WORKING_HOURS = {
  0: { from: 0, to: 0 },
  1: { from: 8, to: 17 },
  2: { from: 8, to: 17 },
  3: { from: 8, to: 17 },
  4: { from: 8, to: 17 },
  5: { from: 8, to: 17 },
  6: { from: 8, to: 12 },
};

const VISIBLE_HOURS = { from: 7, to: 18 };

export function CalendarProvider({ 
  children, 
  users, 
  events, 
  onDateChange, 
  onUserIdChange,
  onEventClick,
  initialDate
}: { 
  children: React.ReactNode; 
  users: IUser[]; 
  events: IEvent[];
  onDateChange?: (date: Date) => void;
  onUserIdChange?: (userId: IUser["id"] | "all") => void;
  onEventClick?: (event: IEvent) => void;
  initialDate?: Date;
}) {


  const [badgeVariant, setBadgeVariant] = useState<TBadgeVariant>("colored");
  const [visibleHours, setVisibleHours] = useState<TVisibleHours>(VISIBLE_HOURS);
  const [workingHours, setWorkingHours] = useState<TWorkingHours>(WORKING_HOURS);

  const [selectedDate, setSelectedDate] = useState(initialDate || new Date(2025, 7, 1, 12, 0, 0)); // August 1, 2025 at noon
  const [selectedUserId, setSelectedUserId] = useState<IUser["id"] | "all">("all");

  // Use the events passed from the parent component (from API)
  // We still keep localEvents for any local modifications
  const [localEvents, setLocalEvents] = useState<IEvent[]>(events);

  // Update localEvents when events prop changes
  useEffect(() => {
    setLocalEvents(events);
  }, [events]);

  // Update selectedDate when initialDate prop changes
  useEffect(() => {
    if (initialDate) {
      setSelectedDate(initialDate);
    }
  }, [initialDate]);

  const handleSelectDate = (date: Date | undefined) => {
    if (!date) return;
    console.log('Calendar context: date changed to', date);
    setSelectedDate(date);
    // Only call onDateChange if it's a significant change (different day)
    // This prevents unnecessary parent re-renders
    if (selectedDate.toDateString() !== date.toDateString()) {
      onDateChange?.(date);
    }
  };

  const handleSelectUserId = (userId: IUser["id"] | "all") => {
    console.log('Calendar context: user changed to', userId);
    setSelectedUserId(userId);
    onUserIdChange?.(userId);
  };

  const createEvent = (event: IEvent) => {
    setLocalEvents(prev => [...prev, event]);
  };

  const handleEventClick = (event: IEvent) => {
    console.log('Calendar context: event clicked', event);
    onEventClick?.(event);
  };

  return (
    <CalendarContext.Provider
      value={{
        selectedDate,
        setSelectedDate: handleSelectDate,
        selectedUserId,
        setSelectedUserId: handleSelectUserId,
        badgeVariant,
        setBadgeVariant,
        users,
        visibleHours,
        setVisibleHours,
        workingHours,
        setWorkingHours,
        // If you go to the refetch approach, you can remove the localEvents and pass the events directly
        events: localEvents,
        setLocalEvents,
        createEvent,
        onEventClick: handleEventClick,
        onDateChange,
        onUserIdChange,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar(): ICalendarContext {
  const context = useContext(CalendarContext);
  if (!context) throw new Error("useCalendar must be used within a CalendarProvider.");
  return context;
} 