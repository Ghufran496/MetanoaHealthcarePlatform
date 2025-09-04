import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Clock } from "lucide-react";

interface EventDateTimePickerProps {
  selectedDate: Date | undefined;
  startTime: string;
  endTime: string;
  onDateChange: (date: Date | undefined) => void;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  disabled?: boolean;
}

// Calculate duration between two times (moved outside component to prevent re-creation)
const calculateDuration = (startTime: string, endTime: string): string => {
  if (!startTime || !endTime) return "";
  
  try {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    const startDate = new Date();
    startDate.setHours(startHour, startMinute, 0, 0);
    
    const endDate = new Date();
    endDate.setHours(endHour, endMinute, 0, 0);
    
    // Disallow overnight: end must be after start on the same day
    if (endDate <= startDate) {
      return "";
    }
    
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    
    if (diffMinutes <= 0) return "";
    
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    
    if (hours > 0 && minutes > 0) {
      return `${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}min`;
    } else if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}h`;
    } else {
      return `${minutes.toString().padStart(2, '0')}min`;
    }
  } catch (error) {
    console.error("Error calculating duration:", error);
    return "";
  }
};

export function EventDateTimePicker({
  selectedDate,
  startTime,
  endTime,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  disabled = false
}: EventDateTimePickerProps) {
  const { t } = useTranslation();
  // Internal error state
  const [errors, setErrors] = useState<{ eventDate?: string; startTime?: string; endTime?: string }>({});
  
  // Popover states
  
  // Refs for scrolling to calculated times
  const endTimeScrollRef = useRef<HTMLDivElement>(null);
  
  // Internal time utilities
  const getCurrentTime = useCallback(() => {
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
  }, []);

  // Internal validation function
  const validateDateTime = useCallback(() => {
    const newErrors: { eventDate?: string; startTime?: string; endTime?: string } = {};
    
    if (!selectedDate) {
      newErrors.eventDate = t('calendar.validation.date_required');
    }
    
    if (!startTime) {
      newErrors.startTime = t('calendar.validation.start_time_required');
    }
    
    if (!endTime) {
      newErrors.endTime = t('calendar.validation.end_time_required');
    }
    
    // Time validation
    if (selectedDate && startTime && endTime) {
      try {
        const startDateTime = new Date(selectedDate);
        const [startHour, startMinute] = startTime.split(':').map(Number);
        startDateTime.setHours(startHour, startMinute);
        
        const endDateTime = new Date(selectedDate);
        const [endHour, endMinute] = endTime.split(':').map(Number);
        endDateTime.setHours(endHour, endMinute);
        
        if (endDateTime <= startDateTime) {
          newErrors.endTime = "End time must be after start time";
        }
      } catch (error) {
        newErrors.endTime = "Invalid time format";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [selectedDate, startTime, endTime]);
  
  // Auto-fill current time when date is selected (only if no start time exists)
  useEffect(() => {
    if (selectedDate && !startTime) {
      const currentTime = getCurrentTime();
      onStartTimeChange(currentTime);
    }
  }, [selectedDate, startTime, onStartTimeChange, getCurrentTime]);

  // Auto-update end time when start time changes (only if no end time exists or if it's invalid)
  useEffect(() => {
    if (startTime && (!endTime || endTime <= startTime)) {
      // Set end time to 1 hour after start time, but clamp to 23:59 if it would roll over
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const startDate = new Date();
      startDate.setHours(startHour, startMinute, 0, 0);
      
      const plusOneHour = new Date(startDate.getTime() + (60 * 60 * 1000));
      const wouldRollOver = plusOneHour.getDate() !== startDate.getDate();
      
      let endHourStr: string;
      let endMinuteStr: string;
      
      if (wouldRollOver) {
        endHourStr = '23';
        endMinuteStr = '59';
      } else {
        endHourStr = plusOneHour.getHours().toString().padStart(2, '0');
        endMinuteStr = plusOneHour.getMinutes().toString().padStart(2, '0');
      }
      
      onEndTimeChange(`${endHourStr}:${endMinuteStr}`);
    }
  }, [startTime, endTime, onEndTimeChange]);
  
  // Duration calculation (memoized)
  const duration = useMemo(() => {
    if (startTime && endTime) {
      return calculateDuration(startTime, endTime);
    }
    return null;
  }, [startTime, endTime]);
  
  // Generate time options for start time dropdown (memoized)
  const startTimeOptions = useMemo(() => {
    const times = [];
    
    // Generate all 15-minute intervals for 24 hours
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const time = new Date();
        time.setHours(hour, minute);
        const timeString = time.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        });
        const value = time.toTimeString().slice(0, 5); // HH:MM format
        times.push({ label: timeString, value });
      }
    }
    
    return times;
  }, []);

  // Generate time options for end time dropdown with durations (memoized)
  const endTimeOptions = useMemo(() => {
    const times: { label: string; value: string; duration: string }[] = [];
    
    if (startTime && startTime.includes(':')) {
      const [startHour, startMinute] = startTime.split(':').map(Number);
      const startDate = new Date();
      startDate.setHours(startHour, startMinute, 0, 0);
      
      // Generate options in 15-minute steps on the SAME day only
      for (let i = 1; i <= 96; i++) { // up to 24h in 15-min increments, will break when day changes
        const optionDate = new Date(startDate.getTime() + (i * 15 * 60 * 1000));
        if (optionDate.getDate() !== startDate.getDate()) {
          break; // stop at midnight
        }
        const hour = optionDate.getHours();
        const minute = optionDate.getMinutes();
        const timeString = optionDate.toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        });
        const value = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const dur = calculateDuration(startTime, value);
        times.push({ 
          label: `${timeString}    ${dur}`,
          value,
          duration: dur
        });
      }

      // Add a final 23:59 option if it's still after the start time and not already included
      const endOfDay = new Date(startDate);
      endOfDay.setHours(23, 59, 0, 0);
      if (endOfDay > startDate) {
        const label = endOfDay.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        const value = `23:59`;
        // avoid duplicate if last generated was already 23:59
        if (!times.some(t => t.value === value)) {
          const dur = calculateDuration(startTime, value);
          times.push({ label: `${label}    ${dur}`, value, duration: dur });
        }
      }
    } else {
      // If no start time is selected, show all time options without durations
      for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 15) {
          const time = new Date();
          time.setHours(hour, minute);
          const timeString = time.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
          });
          const value = time.toTimeString().slice(0, 5); // HH:MM format
          times.push({ 
            label: timeString,
            value,
            duration: ""
          });
        }
      }
    }
    
    return times;
  }, [startTime]);

  // Handle date change with validation
  const handleDateChange = useCallback((date: Date | undefined) => {
    onDateChange(date);
    // Clear error when user makes a selection
    if (date && errors.eventDate) {
      setErrors(prev => ({ ...prev, eventDate: undefined }));
    }
  }, [onDateChange, errors.eventDate]);

  // Handle start time change with validation
  const handleStartTimeChange = useCallback((time: string) => {
    onStartTimeChange(time);
    // Clear error when user makes a selection
    if (time && errors.startTime) {
      setErrors(prev => ({ ...prev, startTime: undefined }));
    }
  }, [onStartTimeChange, errors.startTime]);

  // Handle end time change with validation
  const handleEndTimeChange = useCallback((time: string) => {
    console.log('handleEndTimeChange called with:', time);
    onEndTimeChange(time);
    // Clear error when user makes a selection
    if (time && errors.endTime) {
      setErrors(prev => ({ ...prev, endTime: undefined }));
    }
  }, [onEndTimeChange, errors.endTime]);

  return (
    <div className="flex flex-col gap-2">
      {/* Date and Time Row */}
      <div className="flex flex-wrap gap-2">
        {/* Date Section */}
        <div className="w-40 space-y-2">
                      <label className="text-sm font-medium">{t('calendar.form.labels.date')}</label>
          <Popover>
            <PopoverTrigger asChild>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="text"
                  value={selectedDate ? format(selectedDate, "MMM d, yyyy") : ""}
                  placeholder="Date"
                  readOnly
                  className={`w-full pl-10 focus:ring-0 focus:ring-offset-0 focus:outline-none focus:border-0 text-sm bg-white ${errors.eventDate ? "border-destructive" : ""}`}
                  disabled={disabled}
                />
              </div>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateChange}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {errors.eventDate && (
            <p className="text-sm text-destructive">{errors.eventDate}</p>
          )}
        </div>
        
        {/* Time Fields Group */}
        <div className="flex gap-2">
          {/* Start Time Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('calendar.form.labels.start_time')}</label>
            <Popover>
              <PopoverTrigger asChild>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className={`w-32 pl-10 focus:ring-0 focus:ring-offset-0 focus:outline-none focus:border-0 text-sm bg-white ${errors.startTime ? "border-destructive" : ""} [&::-webkit-calendar-picker-indicator]:hidden`}
                    disabled={disabled}
                  />
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-0 overflow-hidden" align="end">
                <div className="relative">
                  <div 
                    className="max-h-48 overflow-y-auto overscroll-contain" 
                    style={{ 
                      WebkitOverflowScrolling: 'touch',
                      touchAction: 'pan-y',
                      scrollbarWidth: 'thin',
                      msOverflowStyle: 'auto',
                      zIndex: 1,
                      position: 'relative'
                    }}
                    onWheel={(e) => {
                      e.stopPropagation();
                      const target = e.currentTarget;
                      const scrollTop = target.scrollTop;
                      const scrollHeight = target.scrollHeight;
                      const height = target.clientHeight;
                      
                      if (scrollTop === 0 && e.deltaY < 0) {
                        e.preventDefault();
                      } else if (scrollTop + height >= scrollHeight && e.deltaY > 0) {
                        e.preventDefault();
                      }
                    }}
                  >
                    {startTimeOptions.map((time) => (
                    <Button
                      key={time.value}
                      variant="ghost"
                      className={`w-full justify-start text-left font-normal h-8 px-2 rounded-none ${
                        startTime === time.value ? "bg-accent" : ""
                      }`}
                      onClick={() => {
                        handleStartTimeChange(time.value);
                      }}
                      disabled={disabled}
                    >
                        <span className="text-sm">{time.label}</span>
                    </Button>
                  ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            {errors.startTime && (
              <p className="text-sm text-destructive">{errors.startTime}</p>
            )}
          </div>
          
          {/* End Time Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('calendar.form.labels.end_time')}</label>
            <Popover>
              <PopoverTrigger asChild>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => handleEndTimeChange(e.target.value)}
                    className={`w-32 pl-10 focus:ring-0 focus:ring-offset-0 focus:outline-none focus:border-0 text-sm bg-white ${errors.endTime ? "border-destructive" : ""} [&::-webkit-calendar-picker-indicator]:hidden`}
                    disabled={disabled}
                  />
                </div>
              </PopoverTrigger>
                <PopoverContent className="w-48 p-0 overflow-hidden" align="end">
                  <div className="relative">
                    <div 
                      ref={endTimeScrollRef}
                      className="max-h-48 overflow-y-auto overscroll-contain" 
                      style={{ 
                        WebkitOverflowScrolling: 'touch',
                        touchAction: 'pan-y',
                        scrollbarWidth: 'thin',
                        msOverflowStyle: 'auto',
                        zIndex: 1,
                        position: 'relative'
                      }}
                      onWheel={(e) => {
                        e.stopPropagation();
                        const target = e.currentTarget;
                        const scrollTop = target.scrollTop;
                        const scrollHeight = target.scrollHeight;
                        const height = target.clientHeight;
                        
                        if (scrollTop === 0 && e.deltaY < 0) {
                          e.preventDefault();
                        } else if (scrollTop + height >= scrollHeight && e.deltaY > 0) {
                          e.preventDefault();
                        }
                      }}
                    >
                      {endTimeOptions.map((time) => (
                    <Button
                      key={time.value}
                      variant="ghost"
                          className={`w-full justify-start text-left font-normal h-8 px-2 rounded-none ${
                        endTime === time.value ? "bg-accent" : ""
                      }`}
                          data-value={time.value}
                      onClick={() => {
                        console.log('End time button clicked:', time.value);
                        handleEndTimeChange(time.value);
                      }}
                      disabled={disabled}
                    >
                        <span className="text-sm">
                          {time.duration ? (
                            <>
                              {time.label.split('    ')[0]}
                              <span className="text-sm text-xs text-muted-foreground ml-3">
                                {time.label.split('    ')[1]}
                              </span>
                            </>
                          ) : (
                            time.label
                          )}
                        </span>
                    </Button>
                  ))}
                    </div>
                </div>
              </PopoverContent>
            </Popover>
            {errors.endTime && (
              <p className="text-sm text-destructive">{errors.endTime}</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Duration Row - Full Width */}
      <div className="w-full">
        <div className="flex justify-start">
          <span className="text-xs text-muted-foreground">
            {duration ? (
              t('calendar.form.messages.duration_format', { duration })
            ) : (
              t('calendar.form.messages.duration_select_start')
            )}
          </span>
        </div>
      </div>
    </div>
  );
} 