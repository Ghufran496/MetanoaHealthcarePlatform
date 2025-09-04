import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useCalendar } from "../../contexts/calendar-context";

import { DayCell } from "./day-cell";

import { getCalendarCells, calculateMonthEventPositions } from "../../helpers";

import type { IEvent } from "../../interfaces";

interface IProps {
  singleDayEvents: IEvent[];
  multiDayEvents: IEvent[];
}

export function CalendarMonthView({ singleDayEvents, multiDayEvents }: IProps) {
  const { t } = useTranslation();
  const { selectedDate } = useCalendar();

  const allEvents = [...multiDayEvents, ...singleDayEvents];

  const cells = useMemo(() => {
    const calendarCells = getCalendarCells(selectedDate);
    return calendarCells;
  }, [selectedDate]);

  const eventPositions = useMemo(
    () => {
      const positions = calculateMonthEventPositions(multiDayEvents, singleDayEvents, selectedDate);
      return positions;
    },
    [multiDayEvents, singleDayEvents, selectedDate]
  );

  return (
    <div className="flex flex-col">
      <div className="grid grid-cols-7 divide-x border-l">
        {["sun", "mon", "tue", "wed", "thu", "fri", "sat"].map(day => (
          <div key={day} className="flex items-center justify-center py-2">
            <span className="text-xs font-medium text-muted-foreground">{t(`calendar.weekdays.${day}`)}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y overflow-hidden flex-1">
        {cells.map(cell => (
          <DayCell key={cell.date.toISOString()} cell={cell} events={allEvents} eventPositions={eventPositions} />
        ))}
      </div>
    </div>
  );
} 