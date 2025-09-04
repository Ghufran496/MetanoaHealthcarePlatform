import React from "react";
import { Badge } from "@/components/ui/badge";
import { BadgeCheck, XCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type InsuranceStatus = "approved" | "not_approved" | "no_data";

interface InsuranceBadgeProps {
  status: InsuranceStatus;
  className?: string;
}

export function InsuranceBadge({ status, className }: InsuranceBadgeProps) {
  const getBadgeConfig = (status: InsuranceStatus) => {
    switch (status) {
      case "approved":
        return {
          label: "Insurance Approved",
          icon: BadgeCheck,
          variant: "default" as const,
          className: "bg-green-50 text-green-700 border-green-200 hover:bg-green-100",
          iconClassName: "text-green-600"
        };
      case "not_approved":
        return {
          label: "Insurance Not Approved",
          icon: XCircle,
          variant: "secondary" as const,
          className: "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
          iconClassName: "text-red-600"
        };
      case "no_data":
        return {
          label: "No Insurance Data",
          icon: HelpCircle,
          variant: "outline" as const,
          className: "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100",
          iconClassName: "text-gray-500"
        };
    }
  };

  const config = getBadgeConfig(status);
  const IconComponent = config.icon;

  return (
    <Badge
      variant={config.variant}
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border transition-colors duration-200",
        config.className,
        className
      )}
    >
      <IconComponent className={cn("h-3.5 w-3.5", config.iconClassName)} />
      <span>{config.label}</span>
    </Badge>
  );
} 