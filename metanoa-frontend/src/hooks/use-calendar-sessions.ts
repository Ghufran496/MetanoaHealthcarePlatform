import { useState, useEffect, useRef } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay, isWithinInterval } from 'date-fns';
import type { IEvent, TCalendarView } from '@/components/calendar/interfaces';
import { fallbackEvents } from '@/app/calendar/fallback-data';

interface CalendarSessionsResponse {
  message: string;
  events: IEvent[];
  count: number;
}

interface UseCalendarSessionsProps {
  selectedDate: Date;
  view: TCalendarView;
}

interface CacheEntry {
  events: IEvent[];
  startDate: Date;
  endDate: Date;
  fetchTime: Date;
}

export function useCalendarSessions({ selectedDate, view }: UseCalendarSessionsProps) {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());

  useEffect(() => {
    const checkCacheAndFetch = async () => {
      console.log('Calendar sessions: checking cache for date:', selectedDate, 'view:', view);

      // Calculate the required date range for current view
      let requiredStartDate: Date;
      let requiredEndDate: Date;

      switch (view) {
        case 'month':
          requiredStartDate = startOfMonth(selectedDate);
          requiredEndDate = endOfMonth(selectedDate);
          break;
        case 'week':
          requiredStartDate = startOfWeek(selectedDate);
          requiredEndDate = endOfWeek(selectedDate);
          break;
        case 'day':
          requiredStartDate = startOfDay(selectedDate);
          requiredEndDate = endOfDay(selectedDate);
          break;
        case 'agenda':
          requiredStartDate = startOfMonth(selectedDate);
          requiredEndDate = endOfMonth(selectedDate);
          break;
        default:
          requiredStartDate = startOfMonth(selectedDate);
          requiredEndDate = endOfMonth(selectedDate);
      }

      // Create cache key based on the month (we cache by month for efficiency)
      const cacheKey = format(startOfMonth(selectedDate), 'yyyy-MM');
      const cached = cacheRef.current.get(cacheKey);

      // Check if we have valid cached data that covers the required range
      if (cached && 
          cached.startDate <= requiredStartDate && 
          cached.endDate >= requiredEndDate) {
        console.log('Calendar sessions: using cached data for', cacheKey);
        
        // Filter cached events to show only those in the required range
        const filteredEvents = cached.events.filter(event => {
          const eventDate = new Date(event.startDate);
          return isWithinInterval(eventDate, {
            start: requiredStartDate,
            end: requiredEndDate
          });
        });
        
        setEvents(filteredEvents);
        setLoading(false);
        return;
      }

      // Need to fetch new data
      console.log('Calendar sessions: fetching new data for', cacheKey);
      setLoading(true);
      setError(null);

      try {
        // Always fetch the full month for caching efficiency
        const fetchStartDate = startOfMonth(selectedDate);
        const fetchEndDate = endOfMonth(selectedDate);
        
        // Format dates for API
        const startDateStr = format(fetchStartDate, 'yyyy-MM-dd');
        const endDateStr = format(fetchEndDate, 'yyyy-MM-dd');

        // Get API base URL and token
        const baseUrl = import.meta.env.VITE_API_BASE_URL;
        const token = sessionStorage.getItem('access_token');

        if (!baseUrl) {
          console.warn('API base URL not configured, using fallback data');
          // Cache fallback data and filter for current view
          const filteredFallback = fallbackEvents.filter(event => {
            const eventDate = new Date(event.startDate);
            return isWithinInterval(eventDate, {
              start: requiredStartDate,
              end: requiredEndDate
            });
          });
          setEvents(filteredFallback);
          setLoading(false);
          return;
        }

        if (!token) {
          console.warn('No access token found, using fallback data');
          // Cache fallback data and filter for current view
          const filteredFallback = fallbackEvents.filter(event => {
            const eventDate = new Date(event.startDate);
            return isWithinInterval(eventDate, {
              start: requiredStartDate,
              end: requiredEndDate
            });
          });
          setEvents(filteredFallback);
          setLoading(false);
          return;
        }

        // Build query parameters
        const params = new URLSearchParams({
          startDate: startDateStr,
          endDate: endDateStr,
        });

        const url = `${baseUrl}/calendar/sessions?${params}`;
        console.log('Fetching from URL:', url);
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.warn(`Failed to fetch sessions: ${response.status} ${response.statusText}, using fallback data`);
          // Cache fallback data and filter for current view
          const filteredFallback = fallbackEvents.filter(event => {
            const eventDate = new Date(event.startDate);
            return isWithinInterval(eventDate, {
              start: requiredStartDate,
              end: requiredEndDate
            });
          });
          
          // Cache fallback data for this month
          cacheRef.current.set(cacheKey, {
            events: fallbackEvents,
            startDate: fetchStartDate,
            endDate: fetchEndDate,
            fetchTime: new Date()
          });
          
          setEvents(filteredFallback);
          setLoading(false);
          return;
        }

        const data: CalendarSessionsResponse = await response.json();
        console.log('API response:', data);
        
        const fetchedEvents = data.events || [];
        
        // Cache the full month's data
        cacheRef.current.set(cacheKey, {
          events: fetchedEvents,
          startDate: fetchStartDate,
          endDate: fetchEndDate,
          fetchTime: new Date()
        });

        // Filter events for the current view
        const filteredEvents = fetchedEvents.filter(event => {
          const eventDate = new Date(event.startDate);
          return isWithinInterval(eventDate, {
            start: requiredStartDate,
            end: requiredEndDate
          });
        });
        
        setEvents(filteredEvents);
      } catch (err) {
        console.warn('Error fetching calendar sessions:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch sessions');
        
        // Use fallback data and filter for current view
        const filteredFallback = fallbackEvents.filter(event => {
          const eventDate = new Date(event.startDate);
          return isWithinInterval(eventDate, {
            start: requiredStartDate,
            end: requiredEndDate
          });
        });
        
        // Cache fallback data for this month so future navigation works
        cacheRef.current.set(cacheKey, {
          events: fallbackEvents,
          startDate: fetchStartDate,
          endDate: fetchEndDate,
          fetchTime: new Date()
        });
        
        setEvents(filteredFallback);
      } finally {
        setLoading(false);
      }
    };

    checkCacheAndFetch();
  }, [selectedDate, view]);

  return { events, loading, error };
}
