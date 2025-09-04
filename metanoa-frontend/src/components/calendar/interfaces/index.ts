export interface IUser {
  id: string;
  name: string;
  picturePath: string | null;
}

export interface IEvent {
  id: number;
  startDate: string;
  endDate: string;
  title: string;
  color: TEventColor;
  description: string;
  client: IUser;
  therapist: IUser;
}

export interface IEventWithPosition extends IEvent {
  position: number;
  isMultiDay: boolean;
}

export interface ICalendarCell {
  day: number;
  currentMonth: boolean;
  date: Date;
}

export type TCalendarView = "day" | "week" | "month" | "agenda";
export type TEventColor = "blue" | "green" | "red" | "yellow" | "purple" | "orange" | "gray";
export type TBadgeVariant = "dot" | "colored" | "mixed";
export type TWorkingHours = { [key: number]: { from: number; to: number } };
export type TVisibleHours = { from: number; to: number }; 