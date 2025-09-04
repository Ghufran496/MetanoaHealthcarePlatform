import { DataTable } from "@/components/datatable/data-table"
import { createTableConfig } from "@/components/datatable/data-table-columns"
import { PageTitle } from "@/components/ui/page-title"
import { useTranslation } from "react-i18next"
import { ClientSearchControls } from "./components/ClientSearchControls"
import { ClientPagination } from "./components/ClientPagination"
import { FormSubmissionModal } from "@/components/common"
import { useClients } from "@/hooks/useClients.ts"
import { transformClientsToTableData, useClientColumns } from "./utils/clientUtils.tsx"

interface ClientsHomeProps {
  onRowClick?: (row: any) => void
}

export default function ClientsHome({ onRowClick }: ClientsHomeProps) {
  const { t } = useTranslation();
  const {
    clients,
    pagination,
    loading,
    pageLoading,
    error,
    searchTerm,
    currentPage,
    isSearchActive,
    fetchClients,
    handleSearch,
    handleSearchInputChange,
    handleSearchKeyPress,
    handlePageChange,
    handleAddClient,
    isAddClientModalOpen,
    handleCloseAddClientModal,
    refreshClients,
    handleClearSearch
  } = useClients();

  const columns = useClientColumns(onRowClick);

  // Handle row click
  const handleRowClick = (row: any) => {
    if (onRowClick) {
      onRowClick(row.originalData);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-6">
        <PageTitle title={t("clients.title")} />
        <div className="text-center py-4">
          Loading clients...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-6">
        <PageTitle title={t("clients.title")} />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-red-500 text-lg font-medium mb-2">Error loading clients</div>
            <div className="text-muted-foreground mb-4">{error}</div>
            <button
              onClick={() => fetchClients(currentPage, searchTerm)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tableData = transformClientsToTableData(clients);

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-6">
      <PageTitle title={t("clients.title")} />

      <ClientSearchControls
        searchTerm={searchTerm}
        isSearchActive={isSearchActive}
        onSearchInputChange={handleSearchInputChange}
        onSearchKeyPress={handleSearchKeyPress}
        onSearch={() => handleSearch(searchTerm)}
        onClearSearch={handleClearSearch}
        onAddClient={handleAddClient}
      />

      <div className={`transition-opacity duration-200 ${pageLoading ? 'opacity-50' : 'opacity-100'}`}>
        <DataTable
          data={tableData}
          columns={columns}
          onRowClick={handleRowClick}
          config={createTableConfig({
            enableSearch: false,
            enablePagination: false,
            enableSelection: false,
            enableDragAndDrop: false,
            showAddButton: false,
          })}
        />
      </div>

      <ClientPagination
        pagination={pagination}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        isLoading={pageLoading}
      />

      {/* Form Modal */}
      <FormSubmissionModal
        isOpen={isAddClientModalOpen}
        onClose={handleCloseAddClientModal}
        formId="cc724821-c8ad-4e21-98e5-a8db838665c5"
        title="Add Client"
        onSuccess={refreshClients}
      />
    </div>
  )
} 