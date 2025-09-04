import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import React from "react";

// Note: This component supports multilingual content through children props
// Use translation keys with useTranslation hook in parent components
// Example: <ClientDetailTabsTrigger>{t('client_detail.tabs.therapies')}</ClientDetailTabsTrigger>

// Custom TabsList for Client Detail page: horizontal flex, no bottom border
export function ClientDetailTabsList({ className, ...props }: React.ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={cn(
        "flex gap-6 bg-transparent px-0 py-0 shadow-none rounded-none border-0", // No bottom border
        className
      )}
      {...props}
    />
  );
}

// Custom TabsTrigger for Client Detail page: icon support, underline highlight for active tab
export function ClientDetailTabsTrigger({ className, icon: Icon, children, ...props }: React.ComponentProps<typeof TabsTrigger> & { icon?: React.ElementType }) {
  return (
    <TabsTrigger
      className={cn(
        // No text underline, highlight active tab with a bottom border
        "bg-transparent border-none rounded-none px-0 py-2 text-base font-medium transition-all shadow-none flex items-center gap-2 relative",
        "text-muted-foreground hover:text-primary",
        // Only show underline (bottom border) for active tab
        "after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform after:origin-left data-[state=active]:after:bg-primary data-[state=active]:text-primary",
        className
      )}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 mr-1" />}
      {children}
    </TabsTrigger>
  );
} 