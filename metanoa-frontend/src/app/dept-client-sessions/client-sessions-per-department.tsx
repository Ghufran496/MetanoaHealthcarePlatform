import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, MoreHorizontal, Trash2 } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from '@/components/datatable/data-table'; // Import the DataTable component
import {
  createStatusColumn,
  createTableConfig,
  createNameColumn,
  createDateColumn,
  createScoreColumn,
  createReviewerColumn,
  createCompactActionsColumn,
  COLUMN_WIDTHS
} from "@/components/datatable/data-table-columns";
import { useTranslation } from "react-i18next";
import { AddSessionDialog } from "./add-session";
import { EditSessionDialog } from "./edit-session.tsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";

// Session interface for edit functionality
interface Session {
  id: string;
  name: string;
  description: string;
  date?: Date;
  timeSlot?: string;
  goalIds: string[];
}

// Session data interface for API response
interface SessionData {
  id: number;
  header: string;
  type: string;
  status: string;
  target: string;
  limit: string;
  reviewer: string;
}

interface SessionsClientProfileDepartmentsProps {
  clientId: number | null;
  departmentId: number;
}

// Available session cards data
const sessionCards = [
  {
    title: "Speech Therapy Session", // t('sessions.cards.speech.title')
    description: "Focused therapy session for speech and language development.", // t('sessions.cards.speech.description')
    status: "Scheduled"
  },
  {
    title: "Occupational Therapy Session", // t('sessions.cards.occupational.title')
    description: "Therapy session focusing on fine motor skills and daily living activities.", // t('sessions.cards.occupational.description')
    status: "Completed"
  },
  {
    title: "Physical Therapy Session", // t('sessions.cards.physical.title')
    description: "Therapy session for gross motor skills and physical development.", // t('sessions.cards.physical.description')
    status: "In Progress"
  },
  {
    title: "Behavioral Therapy Session", // t('sessions.cards.behavioral.title')
    description: "Therapy session addressing behavioral challenges and social skills.", // t('sessions.cards.behavioral.description')
    status: "Scheduled"
  },
  {
    title: "Cognitive Assessment Session", // t('sessions.cards.cognitive.title')
    description: "Comprehensive cognitive evaluation and assessment session.", // t('sessions.cards.cognitive.description')
    status: "Completed"
  }
];

export default function SessionsClientProfileDepartments({ clientId, departmentId }: SessionsClientProfileDepartmentsProps) {
  // Add translation hook
  const { t } = useTranslation();
  
  // State for dialog and data
  const [isAddSessionDialogOpen, setIsAddSessionDialogOpen] = useState(false);
  const [isEditSessionDialogOpen, setIsEditSessionDialogOpen] = useState(false);
  const [sessionsDataState, setSessionsDataState] = useState<SessionData[]>([]);
  const [selectedSessionForEdit, setSelectedSessionForEdit] = useState<Session | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sessionIdToDelete, setSessionIdToDelete] = useState<string | null>(null);

  // Fetch sessions data from API
  const fetchSessions = async () => {
    if (!clientId || !departmentId) return;

    setIsLoadingSessions(true);
    setSessionsError(null);

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');

      const response = await fetch(`${baseUrl}/session/list/client/${clientId}/department/${departmentId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch sessions: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setSessionsDataState(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch sessions');
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setSessionsError(error instanceof Error ? error.message : 'Failed to fetch sessions');
    } finally {
      setIsLoadingSessions(false);
    }
  };

  // Fetch sessions when component mounts or when clientId/departmentId changes
  useEffect(() => {
    fetchSessions();
  }, [clientId, departmentId]);
  
  // Open confirm dialog for delete
  const openDeleteConfirm = (sessionId: string) => {
    setSessionIdToDelete(sessionId);
    setIsDeleteDialogOpen(true);
  };

  // Confirm delete action: call API, toast response, refresh
  const confirmDeleteSession = async () => {
    if (!sessionIdToDelete) return;
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      const response = await fetch(`${baseUrl}/session/${sessionIdToDelete}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = (result && (result.message || result.error)) || `Failed to delete session (${response.status})`;
        toast.error(message);
        return;
      }

      const successMessage = (result && (result.message || result.msg)) || 'Session deleted successfully';
      toast.success(successMessage);

      // Refresh sessions
      await fetchSessions();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete session');
    } finally {
      setIsDeleteDialogOpen(false);
      setSessionIdToDelete(null);
    }
  };
  
  // Define columns for the sessions table using reusable components with global defaults
  const sessionColumns: ColumnDef<SessionData>[] = [
    createNameColumn<SessionData>("header", t("sessions.columns.session"), "50%"),
    createDateColumn<SessionData>("type", t("sessions.columns.date"), "10%"),
    createStatusColumn<SessionData>("status", "8%", t),
    createReviewerColumn<SessionData>("reviewer", "10%", t),
    {
      id: "actions",
      header: ({ column }) => (
        <div className="text-right">{t("table.actions.header")}</div>
      ),
      size: 35,
      minSize: 35,
      maxSize: 35,
      cell: ({ row }: { row: any }) => {
        const session = row.original as SessionData;
        const sessionId = session.id?.toString?.() ?? String(session.id);

        return (
          <div data-column-id="actions" className="flex justify-end w-full">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">{t("common.open_menu")}</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openDeleteConfirm(sessionId); }} className="text-red-600">
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("common.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
  
  // State for selected session
  const [selectedSession, setSelectedSession] = useState<null | { title: string; description: string; status: string }>(null);
  
  // Handle add session dialog open
  const handleAddSession = () => {
    setIsAddSessionDialogOpen(true);
  };
  
  // Handle new session submission
  const handleSessionSubmit = () => {
    // Refresh sessions data after adding a new session
    fetchSessions();
  };
  
  // Handle session update
  const handleSessionUpdate = () => {
    // Simply refresh the sessions data after update
    fetchSessions();
    
    // Close the edit dialog
    setIsEditSessionDialogOpen(false);
    setSelectedSessionForEdit(null);
  };
  
  // Handler for row click in sessions table
  const handleSessionRowClick = (row: SessionData) => {
    // Convert the row data to our Session interface
    /*const session: Session = {
      id: row.id.toString(),
      name: row.header,
      description: `Session description for ${row.header}`, // You can add a description field to your data
      date: row.type ? new Date(row.type) : undefined,
      timeSlot: undefined, // Add time slot if available in your data
      goalIds: ["goal-1", "goal-2"] // Default to 2 goals selected
    };*/
    
    setSelectedSessionForEdit({ id: row.id.toString() } as Session);
    setIsEditSessionDialogOpen(true);
  };
  
  return (
    <div className="w-full max-w-full pt-4 pb-4">
      {/* Header with Sessions title and Add Session button on same line */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xl font-semibold">{t("sessions.title")}</h4>
        <Button onClick={handleAddSession}>
          <Plus className="w-4 h-4 mr-2" />
          {t("sessions.add_session")}
        </Button>
      </div>

      {/* Loading state */}
      {isLoadingSessions && (
        <div className="text-center py-4">
          {t("sessions.loading")}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="w-[95vw] max-w-[400px]">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="text-left">{t("sessions.delete.title")}</AlertDialogTitle>
            <AlertDialogDescription className="text-left">
              {t("sessions.delete.description")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <div className="flex items-center gap-3 w-full justify-end">
              <AlertDialogCancel onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsDeleteDialogOpen(false); }}>{t("common.cancel")}</AlertDialogCancel>
              <AlertDialogAction onClick={(e) => { e.preventDefault(); e.stopPropagation(); confirmDeleteSession(); }} className="bg-destructive text-white hover:bg-destructive/90">
                {t("common.delete")}
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Error state */}
      {sessionsError && (
        <div className="text-red-600 text-center py-4">
          {t("common.error_prefix")} {sessionsError}
        </div>
      )}

      {/* Sessions table */}
      {!isLoadingSessions && !sessionsError && (
        <DataTable 
          data={sessionsDataState} 
          columns={sessionColumns}
          onRowClick={handleSessionRowClick}
          config={createTableConfig({
            onAdd: handleAddSession,
            addButtonText: t("sessions.add_session"),
            enableSelection: false,
            enableDragAndDrop: false,
            showAddButton: false,
            enableSearch: false,
            enablePagination: false,
          })}
        />
      )}
      
      {/* Add Session Dialog */}
      <AddSessionDialog
        open={isAddSessionDialogOpen}
        onOpenChange={setIsAddSessionDialogOpen}
        onSubmit={handleSessionSubmit}
        clientId={clientId}
        departmentId={departmentId}
      />
      
      {/* Edit Session Dialog */}
      <EditSessionDialog
        open={isEditSessionDialogOpen}
        onOpenChange={setIsEditSessionDialogOpen}
        sessionId={selectedSessionForEdit?.id} 
        onSubmit={handleSessionUpdate}
        clientId={clientId}
        departmentId={departmentId}
      />
      
      {/* Session Modal - You can implement this similar to AssessmentModal */}
      {selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-2">{selectedSession.title}</h3>
            <p className="text-gray-600 mb-4">{selectedSession.description}</p>
            <div className="flex justify-end">
              <button
                onClick={() => setSelectedSession(null)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                {t("common.close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
