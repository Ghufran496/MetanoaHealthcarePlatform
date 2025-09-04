import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import OverviewTab from "./components/overview-tab";
import HistoryTab from "./components/history-tab";
import DashboardTab from "./components/dashboard-tab";
import { useNavigate } from "react-router-dom";
import { FormSubmissionModal } from "@/components/common";
import { useClientData } from "@/hooks/useClientData";

/**
 * ClientProfilePage
 * - Presents a three-tab interface for a client's profile: Overview, History, and Dashboard
 * - Overview currently renders a profile info card (avatar, name, role, contact info)
 * - History and Dashboard are placeholders to be filled later
 */
export default function ClientProfilePage({ selectedClient }: { selectedClient?: any }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditClientModalOpen, setIsEditClientModalOpen] = useState(false);
  const navigate = useNavigate();
  
  // Add useClientData hook
  const { clientData, loading, error, refetch } = useClientData(selectedClient?.id);

  const handleCloseEditClientModal = () => {
    setIsEditClientModalOpen(false);
  };

  const refreshClient = () => {
    refetch();
    handleCloseEditClientModal();
  };

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'overview':
        return t('clientProfile.tabs.overview');
      case 'dashboard':
        return t('clientProfile.tabs.dashboard');
      default:
        return '';
    }
  };

  return (
    <div className="w-full">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">{t('clientProfile.tabs.overview')}</TabsTrigger>
          <TabsTrigger value="history">{t('clientProfile.tabs.history')}</TabsTrigger>
          <TabsTrigger value="dashboard">{t('clientProfile.tabs.dashboard')}</TabsTrigger>
        </TabsList>

        {/* Dynamic heading based on active tab - only for Overview and Dashboard */}
        {activeTab !== 'history' && (
          <div className="mb-6 flex items-center justify-between">
            <h4 className="text-xl font-semibold">
              {getTabTitle(activeTab)}
            </h4>
            {activeTab === 'overview' && (
              <Button 
                disabled={!selectedClient?.id}
                onClick={() => setIsEditClientModalOpen(true)}
              >
                <Pencil className="w-4 h-4 mr-2" />
                {t('clientProfile.overview.editOverview')}
              </Button>
            )}
          </div>
        )}

        <TabsContent value="overview">
          <OverviewTab selectedClient={clientData || selectedClient} />
        </TabsContent>

        <TabsContent value="history">
          <HistoryTab clientId={clientData?.id || selectedClient?.id} />
        </TabsContent>

        <TabsContent value="dashboard">
          <DashboardTab clientId={clientData?.id || selectedClient?.id} />
        </TabsContent>
      </Tabs>

      {/* Edit Client Modal */}
      <FormSubmissionModal
        isOpen={isEditClientModalOpen}
        onClose={handleCloseEditClientModal}
        formId="cc724821-c8ad-4e21-98e5-a8db838665c5"
        submissionId={selectedClient?.id}
        title={t('clientProfile.overview.editOverview')}
        onSuccess={refreshClient}
      />
    </div>
  );
}


