import React, { useState, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ClientTherapistSelector } from "@/components/ui/client-therapist-selector";
import { EventDateTimePicker } from "@/components/ui/event-date-time-picker";
import type { IEvent, IUser, TEventColor } from "../interfaces";

interface ScheduleSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (event: IEvent) => void;
  users: IUser[];
  selectedDate?: Date;
}

export function AddEventDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  users, 
  selectedDate 
}: ScheduleSessionDialogProps) {
  const { t } = useTranslation();
  // Form state
  const [eventDate, setEventDate] = useState<Date | undefined>(selectedDate);
  const [selectedClient, setSelectedClient] = useState<IUser | null>(null);
  const [selectedTherapist, setSelectedTherapist] = useState<IUser | null>(null);
  
  // Set current time as default start time, rounded up to next 15-minute interval
  const getCurrentTime = () => {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    
    // Round up to next 15-minute interval
    if (minutes % 15 !== 0) {
      minutes = Math.ceil(minutes / 15) * 15;
      if (minutes >= 60) {
        minutes = 0;
        hours = (hours + 1) % 24;
      }
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
  const [startTime, setStartTime] = useState(getCurrentTime());
  const [endTime, setEndTime] = useState("");
  const [color, setColor] = useState<TEventColor>("blue");
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Form validation
  const isFormValid = useMemo(() => {
    return eventDate && startTime && endTime && selectedClient && selectedTherapist;
  }, [eventDate, startTime, endTime, selectedClient, selectedTherapist]);
  
  const handleSubmit = () => {
    // Clear previous errors
    setErrors({});
    
    // Validation
    const newErrors: Record<string, string> = {};
    
    if (!eventDate) {
      newErrors.eventDate = t('calendar.validation.date_required');
    }
    
    if (!startTime) {
      newErrors.startTime = t('calendar.validation.start_time_required');
    }
    
    if (!endTime) {
      newErrors.endTime = t('calendar.validation.end_time_required');
    }
    
    if (!selectedClient) {
      newErrors.client = t('calendar.validation.client_required');
    }
    
    if (!selectedTherapist) {
      newErrors.therapist = t('calendar.validation.therapist_required');
    }
    
    // Time validation
    if (eventDate && startTime && endTime) {
      try {
        const startDateTime = new Date(eventDate);
        const [startHour, startMinute] = startTime.split(':').map(Number);
        startDateTime.setHours(startHour, startMinute);
        
        const endDateTime = new Date(eventDate);
        const [endHour, endMinute] = endTime.split(':').map(Number);
        endDateTime.setHours(endHour, endMinute);
        
        if (endDateTime <= startDateTime) {
          newErrors.endTime = t('calendar.validation.end_time_after_start');
        }
      } catch (error) {
        newErrors.endTime = t('calendar.validation.invalid_time_format');
      }
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    // Create event object
    const startDateTime = new Date(eventDate!);
    const [startHour, startMinute] = startTime.split(':').map(Number);
    startDateTime.setHours(startHour, startMinute);
    
    const endDateTime = new Date(eventDate!);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    endDateTime.setHours(endHour, endMinute);
    
    const event: IEvent = {
      id: Date.now(), // Temporary ID - in real app, this would come from backend
      title: `${selectedClient!.name} - ${selectedTherapist!.name}`, // Client - Therapist format
      description: "", // Empty description
      startDate: startDateTime.toISOString(),
      endDate: endDateTime.toISOString(),
      color,
      client: selectedClient!,
      therapist: selectedTherapist!
    };
    
    onSubmit?.(event);
    onOpenChange(false);
    
    // Reset form
    setEventDate(undefined);
    const newStartTime = getCurrentTime();
    setStartTime(newStartTime);
    
    // Set end time to 1 hour after start time
    const [resetStartHour, resetStartMinute] = newStartTime.split(':').map(Number);
    const resetStartDate = new Date();
    resetStartDate.setHours(resetStartHour, resetStartMinute, 0, 0);
    
    const resetEndDate = new Date(resetStartDate.getTime() + (60 * 60 * 1000));
    const resetEndHour = resetEndDate.getHours().toString().padStart(2, '0');
    const resetEndMinute = resetEndDate.getMinutes().toString().padStart(2, '0');
    
    setEndTime(`${resetEndHour}:${resetEndMinute}`);
    setColor("blue");
    setSelectedClient(null);
    setSelectedTherapist(null);
    setErrors({});
  };
  
  const handleCancel = () => {
    onOpenChange(false);
    
    // Reset form
    setEventDate(selectedDate);
    const cancelStartTime = getCurrentTime();
    setStartTime(cancelStartTime);
    
    // Set end time to 1 hour after start time
    const [cancelStartHour, cancelStartMinute] = cancelStartTime.split(':').map(Number);
    const cancelStartDate = new Date();
    cancelStartDate.setHours(cancelStartHour, cancelStartMinute, 0, 0);
    
    const cancelEndDate = new Date(cancelStartDate.getTime() + (60 * 60 * 1000));
    const cancelEndHour = cancelEndDate.getHours().toString().padStart(2, '0');
    const cancelEndMinute = cancelEndDate.getMinutes().toString().padStart(2, '0');
    
    setEndTime(`${cancelEndHour}:${cancelEndMinute}`);
    setColor("blue");
    setSelectedClient(null);
    setSelectedTherapist(null);
    setErrors({});
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[600px] max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('calendar.actions.schedule_session')}</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
          <div className="space-y-4 px-3 sm:px-4 lg:px-6">
          {/* Client & Therapist Section */}
            <ClientTherapistSelector
              selectedClient={selectedClient}
              selectedTherapist={selectedTherapist}
              onClientChange={setSelectedClient}
              onTherapistChange={setSelectedTherapist}
              users={users}
              clientError={errors.client}
              therapistError={errors.therapist}
              />
          
          {/* Date & Time Section */}
            <EventDateTimePicker
              selectedDate={eventDate}
              startTime={startTime}
              endTime={endTime}
              onDateChange={setEventDate}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
              dateError={errors.eventDate}
              startTimeError={errors.startTime}
              endTimeError={errors.endTime}
            />
        </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            {t('calendar.actions.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={!isFormValid}>
            {t('calendar.actions.create_event')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 