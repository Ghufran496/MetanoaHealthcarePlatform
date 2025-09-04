import { Columns, List, Plus, Grid2x2, CalendarRange } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

import { UserSelect } from "./user-select";
import { TodayButton } from "./today-button";
import { DateNavigator } from "./date-navigator";
import { AddEventDialog as ScheduleSessionDialog } from "../add-event";
import { useCalendar } from "../../contexts/calendar-context";

import type { IEvent, TCalendarView, IUser } from "../../interfaces";

interface IProps {
  view: TCalendarView;
  events: IEvent[];
  users: IUser[];
  onViewChange?: (view: TCalendarView) => void;
  onEventCreate?: (event: IEvent) => void;
}

export function CalendarHeader({ view, events, users, onViewChange, onEventCreate }: IProps) {
  const { t } = useTranslation();
  const [isScheduleSessionOpen, setIsScheduleSessionOpen] = useState(false);
  const { selectedDate } = useCalendar();
  return (
    <div 
      className="border-b p-4 calendar-header-responsive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        alignItems: 'flex-start',
        justifyContent: 'space-between'
      }}
    >
      {/* Left side - Today button and date navigation */}
      <div className="flex items-center gap-4">
        <TodayButton />
        <DateNavigator view={view} events={events} />
      </div>

      {/* Right side - View buttons, user select, and schedule session button */}
      <div className="flex flex-wrap items-center gap-3">
        {/* View buttons group */}
        <div className="inline-flex rounded-md border">
          <Button 
            aria-label={t('calendar.views.day')} 
            size="sm" 
            variant={view === "day" ? "default" : "ghost"} 
            className="rounded-r-none border-r px-3 py-1.5 h-8 [&_svg]:size-4"
            onClick={() => onViewChange?.("day")}
          >
            <List strokeWidth={1.5} />
          </Button>

          <Button
            aria-label={t('calendar.views.week')}
            size="sm"
            variant={view === "week" ? "default" : "ghost"}
            className="rounded-none border-r px-3 py-1.5 h-8 [&_svg]:size-4"
            onClick={() => onViewChange?.("week")}
          >
            <Columns strokeWidth={1.5} />
          </Button>

          <Button
            aria-label={t('calendar.views.month')}
            size="sm"
            variant={view === "month" ? "default" : "ghost"}
            className="rounded-none border-r px-3 py-1.5 h-8 [&_svg]:size-4"
            onClick={() => onViewChange?.("month")}
          >
            <Grid2x2 strokeWidth={1.5} />
          </Button>

          <Button
            aria-label={t('calendar.views.agenda')}
            size="sm"
            variant={view === "agenda" ? "default" : "ghost"}
            className="rounded-l-none px-3 py-1.5 h-8 [&_svg]:size-4"
            onClick={() => onViewChange?.("agenda")}
          >
            <CalendarRange strokeWidth={1.5} />
          </Button>
        </div>

        {/* User select */}
        <UserSelect />

        {/* Schedule Session button */}
        <Button 
          size="sm" 
          className="h-8 px-3 py-1.5"
          onClick={() => setIsScheduleSessionOpen(true)}
          disabled={true}
        >
          <Plus className="size-4" />
          {t('calendar.actions.schedule_session')}
        </Button>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          @media (min-width: 1024px) {
            .calendar-header-responsive {
              flex-direction: row !important;
              align-items: center !important;
              gap: 1.5rem !important;
            }
          }
        `
      }} />
      
      {/* Schedule Session Dialog */}
      <ScheduleSessionDialog
        open={isScheduleSessionOpen}
        onOpenChange={setIsScheduleSessionOpen}
        onSubmit={onEventCreate}
        users={users}
        selectedDate={selectedDate}
      />
    </div>
  );
} 