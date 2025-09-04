import type { IEvent, IUser } from '@/components/calendar/interfaces';

// Fallback users data
export const fallbackUsers: IUser[] = [
  {
    id: "1",
    name: "Dr. Sarah Johnson",
    picturePath: null
  },
  {
    id: "2", 
    name: "Dr. Michael Chen",
    picturePath: null
  },
  {
    id: "3",
    name: "Demo",
    picturePath: null
  }
];

// Fallback events data for August 2025
export const fallbackEvents: IEvent[] = [
  {
    id: 15,
    title: "Jack Reacher - Demo",
    description: "<p>asf</p>",
    startDate: "2025-08-07T08:30:00.000Z",
    endDate: "2025-08-07T09:30:00.000Z",
    color: "orange",
    client: {
      id: "2",
      name: "Jack Reacher",
      picturePath: null
    },
    therapist: {
      id: "3",
      name: "Demo",
      picturePath: null
    }
  },
  {
    id: 16,
    title: "Jack Reacher - Demo",
    description: "<p><strong>Ask peer to play and play for up to 5 minutes</strong><br></p>",
    startDate: "2025-08-07T11:15:00.000Z",
    endDate: "2025-08-07T12:15:00.000Z",
    color: "orange",
    client: {
      id: "2",
      name: "Jack Reacher",
      picturePath: null
    },
    therapist: {
      id: "3",
      name: "Demo",
      picturePath: null
    }
  }
];
