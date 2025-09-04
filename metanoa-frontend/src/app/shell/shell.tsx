import { AppSidebar } from "@/components/shell/app-sidebar"
import { SiteHeader } from "@/components/shell/site-header"
import { Departments } from "@/components/client-detail/departments-accordion";
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ClientDetailTabsList, ClientDetailTabsTrigger } from "@/components/client-detail/client-detail-tabs";
import { Stethoscope, FileText, User, CreditCard, Brain } from "lucide-react";
import { PageTitle } from "@/components/ui/page-title";
import { Button } from "@/components/ui/button";
import { Toaster } from "sonner";
import Clients from "../clients/clients";
import ClientsHome from "../clients/clients-home";
import CalendarPage from "../calendar/calendar";
import WhatsAppPage from "../whatsapp/whatsapp";
import { Dashboard } from "@/editor/components/Dashboard/Dashboard";
import { ResponseRedirect } from "@/editor/components/Forms/ResponseRedirect";
import HomePage from "../home/home";

import React, { useState, useEffect, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, Routes, Route, Navigate } from "react-router-dom";

export default function Page() {
  const { t } = useTranslation();
  const location = useLocation();
  const [selectedClient, setSelectedClient] = useState<any>(null);

  // Lazy-load Client Profile page for the Profile tab
  const ClientProfilePage = React.useMemo(
    () => React.lazy(() => import("@/app/client-profile/client-profile")),
    []
  );

  // Handler for row click in clients table
  const handleClientRowClick = (row: any) => {
    // Ensure we have the client ID for API calls
    setSelectedClient({
      ...row,
      id: row.id
    });
  };

  // Handler to reset client selection
  const handleClientReset = () => {
    setSelectedClient(null);
  };

  // Clear selectedClient when navigating to non-client routes
  useEffect(() => {
    const currentPath = location.pathname;
    // Clear selectedClient if we're not on a client-related route
    if (currentPath !== "/clients" && !currentPath.startsWith("/clients/")) {
      setSelectedClient(null);
    }
  }, [location.pathname]);

  // Also clear selectedClient when the component unmounts or when location changes
  useEffect(() => {
    return () => {
      // Cleanup function to clear selectedClient when component unmounts
      setSelectedClient(null);
    };
  }, []);

  // Determine current route
  const currentPath = location.pathname;



  return (
    <SidebarProvider
      variant="inset"
      style={
        {
          "--sidebar-width": "16rem",
          "--sidebar-width-icon": "3rem",
          "--header-height": "3rem",
        } as React.CSSProperties
      }
    >
      <AppSidebar 
        variant="inset" 
        onClientReset={handleClientReset}
      />
      <SidebarInset>
        <SiteHeader 
          selectedClient={selectedClient}
          onClientReset={handleClientReset}
        />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <Routes>
              {/* Dashboard routes */}
              <Route path="/dashboard/*" element={<Dashboard />} />
              <Route path="/dash" element={<Navigate to="/dashboard" replace />} />
              <Route path="/forms/:formId/response" element={<ResponseRedirect />} />
              <Route path="/forms/:formId/response/edit/:submissionId" element={<ResponseRedirect />} />
              
              {/* Other routes */}
              <Route path="/" element={<HomePage />} />
              
              <Route path="/calendar" element={<CalendarPage />} />
              
              <Route path="/whatsapp" element={<WhatsAppPage />} />
              
              <Route path="/clients" element={
                selectedClient ? (
                  <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-6">
                    {/* Removed back button - client name now shows in header breadcrumb */}
                    <PageTitle title={selectedClient.name || selectedClient.header || 'Client'} />
                    <Tabs defaultValue="therapies" className="w-full">
                      <div className="w-full overflow-x-auto whitespace-nowrap no-scrollbar mb-6">
                        <ClientDetailTabsList className="min-w-max">
                          <ClientDetailTabsTrigger value="therapies" icon={Brain}>{t('client_detail.tabs.therapies')}</ClientDetailTabsTrigger>
                          <ClientDetailTabsTrigger value="profile" icon={User}>{t('client_detail.tabs.profile')}</ClientDetailTabsTrigger>
                          <ClientDetailTabsTrigger value="billing" icon={CreditCard}>{t('client_detail.tabs.billing')}</ClientDetailTabsTrigger>
                        </ClientDetailTabsList>
                      </div>
                      <TabsContent value="therapies">
                        <Departments clientId={selectedClient?.id} />
                      </TabsContent>
                      <TabsContent value="profile">
                        <Suspense fallback={<div>{t('clientProfile.loading')}</div>}>
                          <ClientProfilePage selectedClient={selectedClient} />
                        </Suspense>
                      </TabsContent>
                      <TabsContent value="billing">{t('client_detail.tab_content.billing', 'Billing content')}</TabsContent>
                    </Tabs>
                  </div>
                ) : (
                  <Clients onRowClick={handleClientRowClick} />
                )
              } />
              
              <Route path="/library" element={
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-6">
                  <PageTitle title={t('sidebar.library')} />
                  <p className="text-muted-foreground">Library content coming soon...</p>
                </div>
              } />
              
              {/* Default fallback - redirect to home for unmatched routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </SidebarInset>
      
      {/* Toast notifications */}
      <Toaster />
    </SidebarProvider>
  );
}
