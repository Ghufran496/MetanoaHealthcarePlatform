import React from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format, parseISO } from "date-fns";
import type { IEvent } from "../../interfaces";

interface EventDetailsDialogProps {
  event: IEvent;
  children: React.ReactNode;
}

export function EventDetailsDialog({ event, children }: EventDetailsDialogProps) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

  const eventStart = parseISO(event.startDate);
  const eventEnd = parseISO(event.endDate);

  const getColorClasses = (color: string) => {
    switch (color) {
      case "blue": return "bg-blue-100 text-blue-800 border-blue-200";
      case "green": return "bg-green-100 text-green-800 border-green-200";
      case "red": return "bg-red-100 text-red-800 border-red-200";
      case "yellow": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "purple": return "bg-purple-100 text-purple-800 border-purple-200";
      case "orange": return "bg-orange-100 text-orange-800 border-orange-200";
      case "gray": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <>
      <div onClick={() => setOpen(true)}>
        {children}
      </div>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              <Badge className={getColorClasses(event.color)}>
                {event.color}
              </Badge>
              {" "}{t('calendar.actions.edit_event')} Details
            </DialogTitle>
            <DialogDescription>
              Event information
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Removed description section */}
            
            <div>
              <h4 className="font-semibold mb-2">{t('calendar.labels.time')}</h4>
              <p className="text-sm text-muted-foreground">
                {t('calendar.labels.start')}: {format(eventStart, "PPP 'at' h:mm a")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('calendar.labels.end')}: {format(eventEnd, "PPP 'at' h:mm a")}
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">{t('calendar.labels.client')}</h4>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={event.client.picturePath || ""} />
                  <AvatarFallback className="text-xs">
                    {event.client.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{event.client.name}</span>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">{t('calendar.labels.therapist')}</h4>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={event.therapist.picturePath || ""} />
                  <AvatarFallback className="text-xs">
                    {event.therapist.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{event.therapist.name}</span>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">{t('calendar.labels.duration')}</h4>
              <p className="text-sm text-muted-foreground">
                {Math.round((eventEnd.getTime() - eventStart.getTime()) / (1000 * 60))} minutes
              </p>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t('calendar.actions.close')}
            </Button>
            <Button>
              {t('calendar.actions.edit_event')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
} 