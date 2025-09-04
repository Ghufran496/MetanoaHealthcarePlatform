import React, { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CalendarIcon } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { useTranslation } from "react-i18next";

// Scale descriptions for each value - shortened
const scaleDescriptions = {
  "-2": "Much less than expected",
  "-1": "Less than expected",
  "0": "Expected level",
  "1": "More than expected",
  "2": "Much more than expected"
};

// Color classes for each scale value - using !important to override shadcn defaults
const scaleColors = {
  "-2": "!bg-white data-[state=on]:!bg-red-500 data-[state=on]:!text-white",
  "-1": "!bg-white data-[state=on]:!bg-orange-500 data-[state=on]:!text-white",
  "0": "!bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800",
  "1": "!bg-white data-[state=on]:!bg-green-500 data-[state=on]:!text-white",
  "2": "!bg-white data-[state=on]:!bg-emerald-500 data-[state=on]:!text-white"
};

interface Gas5PointScaleProps {
  selectedValue?: string; // Will default to "0" if not provided
  onValueChange?: (value: string) => void;
  assessmentDate?: Date;
  onDateChange?: (date: Date | undefined) => void;
  disabled?: boolean;
  className?: string;
  title?: string; // Custom title for the scale
  hideDatePicker?: boolean; // New prop to hide date picker
}

export function Gas5PointScale({
  selectedValue = "0",
  onValueChange,
  assessmentDate,
  onDateChange,
  disabled = false,
  className,
  title = "Goal Attainment Scale", // Default title
  hideDatePicker = false // Default to false
}: Gas5PointScaleProps) {
  const { t } = useTranslation();
  // Internal state for component-only usage
  const [internalValue, setInternalValue] = useState(selectedValue || "0");
  const [internalDate, setInternalDate] = useState<Date | undefined>(assessmentDate);

  // Allowed GAS values for validation
  const allowedValues = useMemo(() => new Set(["-2", "-1", "0", "1", "2"]), []);

  // Derive a sanitized, always-valid value to avoid an unselected state
  const derivedSelectedValue = onValueChange ? (selectedValue ?? "0") : internalValue;
  const currentValue = allowedValues.has(derivedSelectedValue as string) ? (derivedSelectedValue as string) : "0";
  const currentDate = onDateChange ? assessmentDate : internalDate;

  const handleValueChange = (value: string) => {
    // Guard against empty or invalid values; coerce to "0" to ensure a selection
    const next = allowedValues.has(value) ? value : "0";
    if (next !== currentValue) {
      if (onValueChange) {
        onValueChange(next);
      } else {
        setInternalValue(next);
      }
    }
  };

  const handleDateChange = (date: Date | undefined) => {
    if (onDateChange) {
      onDateChange(date);
    } else {
      setInternalDate(date);
    }
  };

  // If a controlled parent passes an invalid/empty value, immediately normalize it to "0"
  useEffect(() => {
    if (onValueChange && !allowedValues.has(selectedValue ?? "")) {
      onValueChange("0");
    }
  }, [onValueChange, allowedValues, selectedValue]);

    return (
    <div className={cn("w-full space-y-3 sm:space-y-4", className)}>
      {/* Unified GAS Component - Full width */}
      <div className="w-full space-y-2 sm:space-y-3">
        {/* Title - Left aligned */}
        <div className="w-full">
          <h3 className="text-xs sm:text-sm font-medium">{title}</h3>
        </div>
        
        {/* Toggle Group - Left aligned */}
        <ToggleGroup
          type="single"
          value={currentValue}
          onValueChange={handleValueChange}
          disabled={disabled}
          variant="outline"
          className="w-full"
          // Ensure one option is always selected (radio button behavior)
        >
          {["-2", "-1", "0", "1", "2"].map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className={cn(
                "w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-xs sm:text-sm font-semibold transition-all duration-200 flex-shrink-0",
                scaleColors[value as keyof typeof scaleColors]
              )}
              aria-label={`Scale value ${value}`}
            >
              {value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        
        {/* Description Text - Centered under the button group */}
        <div className="flex justify-center w-full">
          <p className="text-xs sm:text-sm text-muted-foreground text-center">
            {currentValue === "-2" && t("goals.labels.gas_scale.much_less_than_expected")}
            {currentValue === "-1" && t("goals.labels.gas_scale.less_than_expected")}
            {currentValue === "0" && t("goals.labels.gas_scale.expected_level")}
            {currentValue === "1" && t("goals.labels.gas_scale.more_than_expected")}
            {currentValue === "2" && t("goals.labels.gas_scale.much_more_than_expected")}
          </p>
        </div>
        
        {/* Date Label - Left aligned - Only show when date picker is visible */}
        {!hideDatePicker && (
          <div className="w-full">
            <label className="text-xs sm:text-sm font-medium">{t("goals.labels.gas_scale.assessment_date_label")}</label>
          </div>
        )}
        
        {/* Date Picker - Full width - Only show when hideDatePicker is false */}
        {!hideDatePicker && (
          <div className="w-full">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal text-xs sm:text-sm h-8 sm:h-10",
                    !currentDate && "text-muted-foreground"
                  )}
                  disabled={disabled}
                >
                  <CalendarIcon className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                  {currentDate ? formatDate(currentDate) : t("goals.labels.assessment_date")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={currentDate}
                  onSelect={handleDateChange}
                  disabled={(date) => date < new Date("1900-01-01")}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        )}
      </div>
    </div>
  );
} 