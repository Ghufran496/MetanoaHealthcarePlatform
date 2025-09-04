import React, { useState } from "react";
import { CalendarProvider } from "@/components/calendar/contexts/calendar-context";
import { ClientContainer } from "@/components/calendar/components/client-container";
import { PageTitle } from "@/components/ui/page-title";
import { useTranslation } from "react-i18next";
import { useCalendarSessions } from "@/hooks/use-calendar-sessions";
import { useCalendarUsers } from "@/hooks/use-calendar-users";
import { EditSessionDialog } from "@/app/dept-client-sessions/edit-session";
import type { TCalendarView, IEvent } from "@/components/calendar/interfaces";

export default function CalendarPage() {
  const { t } = useTranslation();
  const [currentView, setCurrentView] = useState<TCalendarView>("month");
  const [selectedDate, setSelectedDate] = useState(new Date(2025, 7, 1)); // August 1, 2025
  const [selectedUserId, setSelectedUserId] = useState<string>("all");
  
  // State for edit session dialog
  const [isEditSessionOpen, setIsEditSessionOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
  };

  const handleUserIdChange = (userId: string) => {
    setSelectedUserId(userId);
  };

  const handleViewChange = (view: TCalendarView) => {
    setCurrentView(view);
  };

  // Handle event click
  const handleEventClick = (event: IEvent) => {
    setSelectedEvent(event);
    setIsEditSessionOpen(true);
  };

  // Handle edit session dialog close
  const handleEditSessionClose = () => {
    setIsEditSessionOpen(false);
    setSelectedEvent(null);
  };

  // Handle edit session submit (refresh calendar data)
  const handleEditSessionSubmit = () => {
    // The calendar will automatically refresh when the dialog closes
    // since the useCalendarSessions hook will refetch data
  };

  // Fetch sessions from API
  const { events, loading: sessionsLoading, error: sessionsError } = useCalendarSessions({
    selectedDate,
    view: currentView,
  });

  // Fetch users from API or extract from events
  const { users, loading: usersLoading, error: usersError } = useCalendarUsers({
    events,
  });

  // Calendar data loaded and ready to use

  return (
    <>
      <CalendarProvider 
        users={users || []} 
        events={events || []}
        onDateChange={handleDateChange}
        onUserIdChange={handleUserIdChange}
        onEventClick={handleEventClick}
        initialDate={selectedDate}
      >
        {/* Consistent page padding and spacing like Clients page */}
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-6">
          <PageTitle title={t('sidebar.calendar')} />
          <ClientContainer 
            view={currentView} 
            onViewChange={handleViewChange}
            loading={sessionsLoading || usersLoading}
          />
        </div>
      </CalendarProvider>

      {/* Edit Session Dialog */}
      {selectedEvent && (
        <EditSessionDialog
          open={isEditSessionOpen}
          onOpenChange={handleEditSessionClose}
          onSubmit={handleEditSessionSubmit}
          sessionId={selectedEvent.id.toString()}
          clientId={parseInt(selectedEvent.client.id)}
          departmentId={1} // Default department ID - you might need to get this from the event data
        />
      )}
    </>
  );
} 