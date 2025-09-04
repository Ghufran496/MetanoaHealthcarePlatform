import { useState, useEffect } from 'react';
import type { IUser, IEvent } from '@/components/calendar/interfaces';
import { fallbackUsers } from '@/app/calendar/fallback-data';

interface UseCalendarUsersProps {
  events?: IEvent[];
}

export function useCalendarUsers({ events }: UseCalendarUsersProps) {
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);

      console.log('Fetching users with events:', events?.length || 0);

      try {
        // Extract unique users from events data
        if (events && events.length > 0) {
          const uniqueUsers = new Map<string, IUser>();
          
          events.forEach(event => {
            // Add therapist
            if (event.therapist && !uniqueUsers.has(event.therapist.id)) {
              uniqueUsers.set(event.therapist.id, event.therapist);
            }
            
            // Add client
            if (event.client && !uniqueUsers.has(event.client.id)) {
              uniqueUsers.set(event.client.id, event.client);
            }
          });
          
          setUsers(Array.from(uniqueUsers.values()));
        } else {
          // Fallback to fallback data
          setUsers(fallbackUsers);
        }
      } catch (err) {
        console.warn('Error processing calendar users:', err);
        setError(err instanceof Error ? err.message : 'Failed to process users');
        setUsers(fallbackUsers);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [events]);

  return { users, loading, error };
}
