import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import React, { useState, Suspense } from "react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { useClientData } from "@/hooks/useClientData";

function RightSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  // Add translation hook
  const { t } = useTranslation();
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="ml-4 mr-2 w-[120px]"> {/* margin right for spacing */}
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {/* Internationalized quarter options */}
        <SelectItem value="Quarter 2">{t("client_detail.quarters.q2")}</SelectItem>
        <SelectItem value="Quarter 3">{t("client_detail.quarters.q3")}</SelectItem>
        <SelectItem value="Quarter 4">{t("client_detail.quarters.q4")}</SelectItem>
      </SelectContent>
    </Select>
  );
}

function LeftChevronAccordionTrigger({ children, ...props }: React.ComponentProps<typeof AccordionTrigger>) {
  return (
    <AccordionTrigger {...props} className="flex flex-row-reverse justify-end gap-2 pl-4 cursor-pointer">
      <span className="flex-1 text-left flex items-center justify-between">
        {children}
        {/* Removed RightSelect dropdown */}
      </span>
    </AccordionTrigger>
  );
}

const AssessmentsPage = React.lazy(() => import("@/app/dept-client-assessments/client-assessments-per-department"));
const GoalsPage = React.lazy(() => import("@/app/dept-client-goals/client-goals-per-department"));
const SessionsPage = React.lazy(() => import("@/app/dept-client-sessions/client-sessions-per-department"));

interface DepartmentTabsProps {
  clientId: number | null;
  departmentId: number;
}

function DepartmentTabs({ clientId, departmentId }: DepartmentTabsProps) {
  // Add translation hook
  const { t } = useTranslation();
  const [tab, setTab] = useState("sessions");
  return (
    <Tabs value={tab} onValueChange={setTab} defaultValue="sessions" className="w-full">
      <TabsList className="justify-center">
        {/* Internationalized tab triggers */}
        <TabsTrigger value="sessions">{t("client_detail.tabs.sessions")}</TabsTrigger>
        <TabsTrigger value="goals">{t("client_detail.tabs.goals")}</TabsTrigger>
        <TabsTrigger value="assessments">{t("client_detail.tabs.assessments")}</TabsTrigger>
      </TabsList>
      <TabsContent value="sessions">
        <Suspense fallback={<div>Loading sessions...</div>}>
          <SessionsPage clientId={clientId} departmentId={departmentId}/>
        </Suspense>
      </TabsContent>
      <TabsContent value="goals">
        <Suspense fallback={<div>Loading goals...</div>}>
          <GoalsPage clientId={clientId} departmentId={departmentId} />
        </Suspense>
      </TabsContent>
      <TabsContent value="assessments">
        <Suspense fallback={<div>{t("client_detail.loading_assessments")}</div>}>
          <AssessmentsPage clientId={clientId} departmentId={departmentId} />
        </Suspense>
      </TabsContent>
    </Tabs>
  );
}

interface DepartmentsProps {
  clientId: number | null;
}

export function Departments({ clientId }: DepartmentsProps) {
  // Add translation hook
  const { t } = useTranslation();
  const { clientData, loading, error } = useClientData(clientId);

  if (loading) {
    return (
      <div className="w-full border rounded-lg border-border p-4">
        <div className="text-center py-4">
          Loading departments...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full border rounded-lg border-border p-4">
        <div className="text-center text-red-500">Error loading departments: {error}</div>
      </div>
    );
  }

  if (!clientData || !clientData.departments || clientData.departments.length === 0) {
    return (
      <div className="w-full border rounded-lg border-border p-4">
        <div className="text-center text-muted-foreground">No departments found for this client.</div>
      </div>
    );
  }

  // Default to first department being open (therapist's department)
  const defaultOpenDepartment = clientData.departments[0]?.id.toString() || "";

  return (
    <Accordion type="single" collapsible className="w-full border rounded-lg border-border" defaultValue={defaultOpenDepartment}>
      {clientData.departments.map((department) => (
        <AccordionItem key={department.id} value={department.id.toString()}>
          <LeftChevronAccordionTrigger>
            {department.name}
          </LeftChevronAccordionTrigger>
          <AccordionContent className="px-4">
            <DepartmentTabs clientId={clientId} departmentId={department.id} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
} 