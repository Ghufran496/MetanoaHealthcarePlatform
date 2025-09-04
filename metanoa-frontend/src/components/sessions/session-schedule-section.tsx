import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface SessionScheduleSectionProps {
  onDateSelection?: (date: Date) => void;
  onTimeSlotSelection?: (timeSlot: string) => void;
  selectedDate?: Date | null;
  selectedTimeSlot?: string | null;
  disabled?: boolean;
}

export function SessionScheduleSection({ 
  onDateSelection,
  onTimeSlotSelection,
  selectedDate,
  selectedTimeSlot,
  disabled = false
}: SessionScheduleSectionProps) {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="border border-border rounded-lg">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="schedule" className="border-none">
            <AccordionTrigger className="text-base font-semibold px-4 py-3">
              Session Date
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4">
              <div className="space-y-4">
                <div className="border border-border rounded-lg p-8">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">Calendar Component</h3>
                    <p className="text-sm text-muted-foreground">
                      Calendar component is being rebuilt to match the big-calendar demo exactly.
                    </p>
                    {/* TODO: Add actual calendar component here */}
                    {selectedDate && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Selected: {selectedDate.toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
} 