import React from "react";
// import { PageTitle } from "@/components/ui/page-title";
// import { useTranslation } from "react-i18next";
// import { SectionCards } from "@/components/charts-graphs/section-cards";
// import { ChartAreaInteractive } from "@/components/charts-graphs/chart-area-interactive";
// import Clients from "../clients/clients";
import { useAuth } from "@/contexts/AuthContext";

export default function HomePage() {
  // const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      {/* <PageTitle title={t('sidebar.home')} />
      <SectionCards />
      <div className="px-4 lg:px-6">
        <ChartAreaInteractive />
      </div>
      <div className="px-6">
        <Clients onRowClick={() => {}} />
      </div> */}
      
      {/* Simple welcome message */}
      <div className="py-8 px-6">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome {user?.name || 'User'}
        </h1>
      </div>
    </div>
  );
} 