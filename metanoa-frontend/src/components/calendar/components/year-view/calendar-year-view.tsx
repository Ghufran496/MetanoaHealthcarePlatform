import { format } from "date-fns";
import { useTranslation } from "react-i18next";

import type { IEvent } from "../../interfaces";

interface IProps {
  allEvents: IEvent[];
}

export function CalendarYearView({ allEvents }: IProps) {
  const { t } = useTranslation();
  
  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4">{t('calendar.views.year')} View</h2>
      <p className="text-muted-foreground">{t('calendar.messages.year_view_coming_soon')}</p>
      <p className="text-sm text-muted-foreground mt-2">{t('calendar.messages.events_count')} {allEvents.length}</p>
    </div>
  );
} 