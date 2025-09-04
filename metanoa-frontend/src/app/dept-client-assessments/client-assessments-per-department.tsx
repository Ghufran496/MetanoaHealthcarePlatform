import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from '@/components/datatable/data-table'; // Import the DataTable component
import {
  createStatusColumn,
  createTableConfig,
  createNameColumn,
  createDateColumn,
  createCompactActionsColumn,
  COLUMN_WIDTHS
} from "@/components/datatable/data-table-columns";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useClientAssessments } from "@/hooks/useClientAssessments";
import { AssessmentModal } from "./do-assesment";
import { ThreeDotsMenu } from "@/components/three-dots-menu/three-dots-menu";

interface AssessmentsClientProfileDepartmentsProps {
  clientId: number | null;
  departmentId: number;
}

export default function AssessmentsClientProfileDepartments({ clientId, departmentId }: AssessmentsClientProfileDepartmentsProps) {
  // Add translation hook
  const { t } = useTranslation();
  const { assessments, loading, error, refetch, deleteAssessmentResponse } = useClientAssessments(clientId, departmentId);

  // Modal state
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string>('');

  const handleOpenModal = (formId: string, submissionId?: string) => {
    setSelectedFormId(formId);
    setSelectedSubmissionId(submissionId || '');
  };

  const handleCloseModal = () => {
    setSelectedFormId('');
    setSelectedSubmissionId('');
  };

  const handleFormSuccess = (result: any) => {
    // Refresh assessments data after successful submission
    refetch();
  };

  // Define columns for the assessments table using reusable components with global defaults
  const assessmentColumns: ColumnDef<any>[] = [
    createNameColumn<any>("name", t("assessments.columns.assessment_name"), "60%"),
    createDateColumn<any>("date", t("assessments.columns.date"), "20%"),
    createStatusColumn<any>("status", "15%", t),

    // Custom actions column without View option for completed assessments
    {
      id: "actions",
      header: ({ column }) => (
        <div className="text-right">{t("table.actions.header")}</div>
      ),
      size: 35,
      minSize: 35,
      maxSize: 35,
      cell: ({ row }: { row: any }) => {
        const assessment = row.original;

        const handleDelete = (itemId: string) => {
          if (assessment.responseId) {
            // Call the async function and let the delete confirmation hook handle the result
            deleteAssessmentResponse(assessment.responseId).catch((error) => {
              console.error('Error deleting assessment response:', error);
              // Re-throw the error so the delete confirmation hook can handle it
              throw error;
            });
          }
        };

        return (
          <div data-column-id="actions" className="flex justify-end w-full">
            <ThreeDotsMenu
              itemId={assessment.responseId || assessment.id}
              onDelete={handleDelete}
              showView={false}
              showEdit={false}
              showDelete={true}
              className="flex justify-end"
              deleteConfirmationTitle={t("assessments.delete.title")}
              deleteConfirmationDescription={t("assessments.delete.description")}
              deleteItemName={t("assessments.delete.item_name")}
            />
          </div>
        );
      },
    },
  ];

  const [search, setSearch] = useState("");

  // Handler for row click in assessments table
  const handleAssessmentRowClick = (row: any) => {
    // The DataTable passes the original data directly
    const rowData = row;
    
    if (rowData?.responseId) {
      // For completed assessments, we need to pass the form ID and the response ID
      // The form ID is the assessment ID, and the response ID is for fetching the submission
      handleOpenModal(rowData.id, rowData.responseId);
    }
  };

  // Handle loading state
  if (loading) {
    return (
      <div className="w-full max-w-full pt-4 pb-4">
        <div className="text-center py-4">
          {t("assessments.loading")}
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="w-full max-w-full pt-4 pb-4">
        <div className="text-red-600 text-center py-4">
          {t("common.error_prefix")} {error}
        </div>
      </div>
    );
  }

  // Transform API data to match table format
  const completedAssessments = assessments?.completed?.map(assessment => {
    const status = assessment.isSigned ? t("assessments.status.signed") : t("assessments.status.not_signed");
    return {
      id: assessment.id,
      name: assessment.name,
      date: assessment.lastUpdatedDate || new Date().toISOString(), // Pass full datetime for time formatting
      status: status, // Now uses actual signature status from API
      responseId: assessment.responseId
    };
  }) || [];

  return (
    <div className="w-full max-w-full pt-4 pb-4">
      {/* DataTable for completed assessments */}
      <h4 className="text-xl font-semibold mb-4">{t("assessments.completed_title")}</h4>
      <DataTable
        data={completedAssessments}
        columns={assessmentColumns}
        onRowClick={handleAssessmentRowClick}
        getRowId={(row: any) => (row.responseId ? String(row.responseId) : String(row.id))}
        config={createTableConfig({
          onAdd: () => {
            // Handle add assessment
          },
          addButtonText: t("assessments.add_assessment"),
          enableSelection: false,
          enableDragAndDrop: false,
          showAddButton: false,
          enableSearch: false,
          enablePagination: false,
          enableColumnSizing: true, // Enable column width control for assessments
        })}
        initialSorting={[{ id: 'date', desc: true }]} // Sort by date descending (latest first)
      />
      {/* Spacing between table and next section */}
      <div className="mb-8"></div>
      {/* No search bar */}
      <h4 className="text-xl font-semibold mb-4">{t("assessments.available_title")}</h4>
      <div className="grid min-w-0 [grid-template-columns:repeat(auto-fill,minmax(308px,1fr))] gap-x-4 gap-y-6 w-full justify-items-start">
        {/* Add Assessment card */}
        
        {assessments?.available?.map((assessment, idx) => (
          <div
            key={assessment.id}
            className="bg-card border border-border rounded-lg p-3 sm:p-4 flex flex-col min-w-0 max-w-[380px] w-full h-[140px] cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              // Open modal for new assessment
              handleOpenModal(assessment.id);
            }}
          >
            <div className="flex items-start mb-1">
              <h3 className="text-base font-semibold flex-1 line-clamp-2" title={assessment.name}>{assessment.name}</h3>
            </div>
            <p className="text-muted-foreground text-sm line-clamp-2">{t("assessments.click_to_start")}</p>
          </div>
        ))}
      </div>

      {/* Assessment Modal */}
      {selectedFormId && (
        <AssessmentModal
          open={!!selectedFormId}
          onOpenChange={(open) => !open && handleCloseModal()}
          formId={selectedFormId}
          submissionId={selectedSubmissionId}
          additionalData={{
            ...(clientId && { clientId }),
            ...(departmentId && { departmentId })
          }}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
} 