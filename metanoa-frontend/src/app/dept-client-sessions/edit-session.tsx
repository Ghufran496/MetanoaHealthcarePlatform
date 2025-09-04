import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { InsuranceBadge, type InsuranceStatus } from "@/components/ui/insurance-badge";
import { RichTextEditorCard } from "@/components/sessions/rich-text-editor-card";
import { EventDateTimePicker } from "@/components/ui/event-date-time-picker";
import { SessionGoalSelection } from "@/components/sessions/session-goal-selection";
import { EditGoalModal } from "../dept-client-goals/edit-goal";

// Update Goal interface to match API response
interface Goal {
  id: string;
  title: string;
  clientGoal?: string;
  description?: string;
  status?: string;
  currentGas?: number | string;
  targetGas?: number | string;
  actualGas?: number | string;
  importance?: number | string;
  difficulty?: number | string;
  weight?: number;
  nextAssessment?: string | null;
  assessmentDone?: string | null;
  currentGasDate?: string | null;
  targetGasDate?: string | null;
  actualGasDate?: string | null;
  // Keep backward compatibility with existing structure
  identifiedNeed?: string;
  strategies?: string;
  domain?: string[];
  reasoning?: string;
}

// Add API response interface
interface GoalsApiResponse {
  success: boolean;
  data: {
    client_id: number;
    department_id: number;
    goals_count: number;
    goals: Goal[];
  };
}

// Session data interface for editing
interface SessionData {
  id: string;
  title: string;
  description: string;
  date: Date;
  startTime: string;
  endTime: string;
  insuranceStatus: InsuranceStatus;
}

interface EditSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: () => void; // No parameters - just a callback to refresh parent data
  sessionId?: string; // Optional session ID for editing specific session
  initialData?: SessionData; // Optional initial data to pre-populate form
  clientId?: number | null; // Add clientId prop
  departmentId?: number; // Add departmentId prop
}

export function EditSessionDialog({ 
  open, 
  onOpenChange, 
  onSubmit, 
  sessionId, 
  initialData,
  clientId,
  departmentId 
}: EditSessionDialogProps) {
  // Add translation hook
  const { t } = useTranslation();
  
  // State for form fields - will be populated from API
  const [sessionDescription, setSessionDescription] = useState("");
  
  // State for session notes
  const [sessionNotes, setSessionNotes] = useState("");
  
  // State for session scheduling
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  
  // State for selected goals
  const [selectedGoalIds, setSelectedGoalIds] = useState<string[]>([]);
  
  // State for showing all goals vs selected only
  const [showAllGoals, setShowAllGoals] = useState(true);
  
  // State for goal dialog
  const [viewingGoal, setViewingGoal] = useState<any>(null);
  
  // Mock insurance status - in real app this would come from API
  const [insuranceStatus, setInsuranceStatus] = useState<InsuranceStatus>(
    initialData?.insuranceStatus || "approved"
  );

  // Add state for goals data
  const [goalsData, setGoalsData] = useState<Goal[]>([]);
  const [isLoadingGoals, setIsLoadingGoals] = useState(false);
  const [goalsError, setGoalsError] = useState<string | null>(null);

  // Add state for session data loading
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  // Add state for session status
  const [sessionStatus, setSessionStatus] = useState<'draft' | 'ongoing' | 'completed'>('draft');

  // Add state reset function
  const resetFormState = () => {
    setSessionDescription("");
    setSessionNotes("");
    setSelectedDate(undefined);
    setStartTime("");
    setEndTime("");
    setSelectedGoalIds([]);
    setShowAllGoals(true);
    setViewingGoal(null);
    setInsuranceStatus("approved");
    setGoalsData([]);
    setIsLoadingGoals(false);
    setGoalsError(null);
    setIsLoadingSession(false);
    setSessionError(null);
    setSessionStatus('draft');
  };

  // Add immediate state reset when dialog opens
  useEffect(() => {
    if (open) {
      // IMMEDIATELY reset all form state to prevent showing old data
      resetFormState();
      
      // Then populate with new data if available
      if (!sessionId) {
        // If no sessionId, use initialData or defaults
        setSessionDescription(initialData?.description || "");
        setSessionNotes("");
        setSelectedDate(initialData?.date || undefined);
        setStartTime(initialData?.startTime || "");
        setEndTime(initialData?.endTime || "");
        setSelectedGoalIds([]);
        setInsuranceStatus(initialData?.insuranceStatus || "approved");
      } else {
        // Fetch session data if sessionId is provided
        fetchSessionData();
      }

      // Always fetch goals when dialog opens
      if (clientId && departmentId) {
        fetchGoals();
      }
    }
  }, [open, sessionId, clientId, departmentId, initialData]);

  // Add state cleanup when dialog closes
  useEffect(() => {
    if (!open) {
      // Clean up state when dialog closes
      resetFormState();
    }
  }, [open]);

  // Add interface for session API response
  interface SessionApiResponse {
    success: boolean;
    message: string;
    data: {
      sessionDate: string;
      startTime: string;
      endTime: string;
      plan: string | null;
      sessionNotes: string | null;
      soapNotes: string | null;
      goals: number[];
    };
  }

  // Add function to fetch session data
  const fetchSessionData = async () => {
    if (!sessionId) {
      return;
    }

    setIsLoadingSession(true);
    setSessionError(null);

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      const url = `${baseUrl}/session/${sessionId}`;
      
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch session: ${response.statusText}`);
      }

      const data: SessionApiResponse = await response.json();

      if (data.success) {
        const sessionData = data.data;
        
        // Populate form fields with API data
        setSelectedDate(new Date(sessionData.sessionDate));
        setStartTime(sessionData.startTime);
        setEndTime(sessionData.endTime);
        setSessionDescription(sessionData.plan || "");
        setSessionNotes(sessionData.sessionNotes || "");
        
        // Convert goal IDs to strings and set selected goals
        setSelectedGoalIds(sessionData.goals.map(id => id.toString()));
        
        // Determine session status based on available data
        // If there are session notes, it's likely completed or ongoing
        // If only plan exists, it's ongoing
        // If neither exist, it's likely a draft
        if (sessionData.sessionNotes && sessionData.sessionNotes.trim() !== '') {
          setSessionStatus('completed');
        } else if (sessionData.plan && sessionData.plan.trim() !== '') {
          setSessionStatus('ongoing');
        } else {
          setSessionStatus('draft');
        }
      } else {
        throw new Error('API returned unsuccessful response');
      }
    } catch (error) {
      console.error('Error fetching session data:', error);
      setSessionError(error instanceof Error ? error.message : 'Failed to fetch session data');
    } finally {
      setIsLoadingSession(false);
    }
  };

  // Add function to fetch goals
  const fetchGoals = async () => {
    if (!clientId || !departmentId) return;
    
    setIsLoadingGoals(true);
    setGoalsError(null);
    
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      const response = await fetch(
        `${baseUrl}/goal/client/${clientId}/department/${departmentId}?status=1&sessionId=${sessionId}`, // Fetch only active goals
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch goals: ${response.statusText}`);
      }
      
      const data: GoalsApiResponse = await response.json();
      
      if (data.success) {
        setGoalsData(data.data.goals);
      } else {
        throw new Error('API returned unsuccessful response');
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
      setGoalsError(error instanceof Error ? error.message : 'Failed to fetch goals');
      setGoalsData([]);
    } finally {
      setIsLoadingGoals(false);
    }
  };

  // Add interface for update session API request
  interface UpdateSessionRequest {
    sessionDate: string;
    startTime: string;
    endTime: string;
    plan: string;
    sessionNotes: string;
    goals: number[];
  }

  // Add interface for update session API response
  interface UpdateSessionResponse {
    success: boolean;
    message: string;
    data?: any;
  }

  // Add state for update loading
  const [isUpdatingSession, setIsUpdatingSession] = useState(false);

  // Update the handleSubmit function to call the API
  const handleSubmit = async () => {
    if (!sessionId || !selectedDate) {
      console.error('Missing sessionId or selectedDate');
      return;
    }

    setIsUpdatingSession(true);

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');

      // Prepare the request data
      const updateData: UpdateSessionRequest = {
        sessionDate: selectedDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
        startTime: startTime,
        endTime: endTime,
        plan: sessionDescription,
        sessionNotes: sessionNotes,
        goals: selectedGoalIds.map(id => parseInt(id)) // Convert string IDs to numbers
      };

      const response = await fetch(`${baseUrl}/session/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update session: ${response.statusText}`);
      }

      const result: UpdateSessionResponse = await response.json();

      if (result.success) {
        
        // Call the onSubmit callback if provided
        if (onSubmit) {
          onSubmit();
        }
        
        // Close the dialog
        onOpenChange(false);
      } else {
        throw new Error(result.message || 'Failed to update session');
      }
    } catch (error) {
      console.error('Error updating session:', error);
      // You might want to show an error message to the user here
      // For now, we'll just log the error
    } finally {
      setIsUpdatingSession(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    onOpenChange(false);
  };

  // Handle goal selection
  const handleGoalSelection = (goalId: string, checked: boolean) => {
    if (checked) {
      setSelectedGoalIds(prev => [...prev, goalId]);
    } else {
      setSelectedGoalIds(prev => prev.filter(id => id !== goalId));
    }
  };

  // Handle view goal
  const handleViewGoal = (goal: any) => {
    setViewingGoal(goal);
  };

  // Handle close goal dialog
  const handleCloseGoalDialog = () => {
    setViewingGoal(null);
  };

  // Handle show all goals toggle
  const handleShowAllGoals = () => {
    setShowAllGoals(true);
  };

  // Add state for plan generation
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Handle generating plan from selected goals
  const handleGeneratePlanFromGoals = async () => {
    if (selectedGoalIds.length === 0) return;
    
    setIsGeneratingPlan(true); // Set loading state
    
    try {
      // Get the selected goals from the fetched goals data
      const selectedGoals = goalsData.filter(goal => selectedGoalIds.includes(goal.id));
      
      // Extract goal titles for API request
      const goalTitles = selectedGoals.map(goal => goal.title);
      
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      
      // Call the API to generate session plan
      const response = await fetch(`${baseUrl}/session/plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          goals: goalTitles
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to generate plan: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Update the session description with the generated plan from API
        setSessionDescription(result.data.plan);
      } else {
        throw new Error(result.message || 'Failed to generate plan');
      }
    } catch (error) {
      console.error('Error generating plan:', error);
      // Fallback to the original logic if API fails
      const selectedGoals = goalsData.filter(goal => selectedGoalIds.includes(goal.id));
      const planHtml = selectedGoals.map(goal => 
        `<li><strong>${goal.title}</strong><br><em>Description:</em> ${goal.description || goal.identifiedNeed || 'Not specified'}<br><em>Client Goal:</em> ${goal.clientGoal || 'Not specified'}</li>`
      ).join('');
      const htmlPlan = `<ul>${planHtml}</ul>`;
      setSessionDescription(htmlPlan);
    } finally {
      setIsGeneratingPlan(false); // Reset loading state
    }
  };

  // Add state for SOAP notes generation
  const [isGeneratingSoapNotes, setIsGeneratingSoapNotes] = useState(false);

  // Handle generating session notes
  const handleGenerateSessionNotes = async () => {
    // Check if there are session notes to convert
    if (!sessionNotes || sessionNotes.trim() === '' || sessionNotes === '<p></p>') {
      return;
    }
    
    setIsGeneratingSoapNotes(true); // Set loading state
    
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      
      // Call the API to generate SOAP notes
      const response = await fetch(`${baseUrl}/session/soap-notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          session_notes: sessionNotes
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to generate SOAP notes: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        // Update the session notes with the generated SOAP notes from API
        setSessionNotes(result.data.soap_notes);
      } else {
        throw new Error(result.message || 'Failed to generate SOAP notes');
      }
    } catch (error) {
      console.error('Error generating SOAP notes:', error);
      // Fallback to the original logic if API fails
      const notesHtml = `<p><strong>Session Notes:</strong></p><p>Generated session notes based on the current session data.</p>`;
      setSessionNotes(notesHtml);
    } finally {
      setIsGeneratingSoapNotes(false); // Reset loading state
    }
  };

  // Check if form is valid
  const isFormValid = selectedDate && startTime && endTime && sessionDescription && sessionDescription !== '<p></p>' && sessionDescription !== '';
  
  // Remove JavaScript-based responsive logic - use CSS instead

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[100vw] h-[100vh] max-w-none max-h-none !flex !flex-col rounded-none">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
              {t("sessions.edit_session") || "Edit Session"}
            </DialogTitle>
            <InsuranceBadge status={insuranceStatus} />
          </div>
        </DialogHeader>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
          <div className="px-4 sm:px-6 lg:px-8">
            {/* Max Width Container - Centers content and limits width to 1600px */}
            <div className="mx-auto max-w-[1600px]">
              {/* Responsive 2-Column Layout - Session Notes LEFT, Session Details RIGHT on desktop */}
              <div className="!grid !grid-cols-1 lg:!grid-cols-[13fr_7fr] gap-6 w-full min-h-0">
                
                {/* Left Column - Session Actions (Session Notes + Session Plan) */}
                <div className="min-w-0 lg:col-span-1">
                  <div className="space-y-4 min-w-0 overflow-wrap-break-word">
                    {/* Session Notes Section */}
                    <RichTextEditorCard
                      title={t("sessions.notes.title") || "Session Notes"}
                      subtitle="Capture the key details from the session — AI will help to refine them into a formal report."
                      value={sessionNotes}
                      onChange={setSessionNotes}
                      placeholder="Add your session observations and click on Generate SOAP Notes"
                      aiButtonLabel={t("sessions.notes.generate_notes") || "Generate Notes"}
                      onAiClick={handleGenerateSessionNotes}
                      aiButtonDisabled={!sessionNotes || sessionNotes.trim() === '' || sessionNotes === '<p></p>'}
                      aiButtonLoading={isGeneratingSoapNotes}
                    />
                    
                    {/* Session Plan Section */}
                    <RichTextEditorCard
                      title={t("sessions.plan.title") || "Session Plan"}
                      subtitle="Plan the next steps and interventions for the client's continued progress."
                      value={sessionDescription}
                      onChange={setSessionDescription}
                      placeholder="Add your session plan and click on Generate Session Plan"
                      aiButtonLabel={t("sessions.plan.generate_from_goals") || "Generate Plan"}
                      onAiClick={handleGeneratePlanFromGoals}
                      aiButtonDisabled={selectedGoalIds.length === 0 || isLoadingGoals}
                      aiButtonLoading={isGeneratingPlan}
                    />
                  </div>

                </div>
                
                {/* Right Column - Session Details (Date/Time + Goals) */}
                <div className="min-w-0 lg:col-span-1">
                  <div className="space-y-4 bg-muted p-3 sm:p-4 rounded-lg">
                    {/* Date & Time Section */}
                    <EventDateTimePicker
                      selectedDate={selectedDate}
                      startTime={startTime}
                      endTime={endTime}
                      onDateChange={setSelectedDate}
                      onStartTimeChange={setStartTime}
                      onEndTimeChange={setEndTime}
                    />
                    
                    {/* Goal Selection Section */}
                    <SessionGoalSelection
                      goals={goalsData}
                      selectedGoalIds={selectedGoalIds}
                      onGoalSelectionChange={handleGoalSelection}
                      onViewGoal={handleViewGoal}
                      showOnlySelected={!showAllGoals}
                      onShowAllGoals={handleShowAllGoals}
                    />
                  </div>
                </div>
                
              </div>
            </div>
          </div>
        </div>
        
        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 w-full justify-end">
            <Button
              variant="ghost"
              onClick={handleCancel}
              disabled={isUpdatingSession}
            >
              {/* Show 'Cancel' for draft status, 'Close' for ongoing and completed status */}
              {sessionStatus === 'draft' ? (t("common.cancel") || "Cancel") : (t("common.close") || "Close")}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid || isUpdatingSession}
            >
              {isUpdatingSession 
                ? (t("sessions.dialog.updating") || "Updating...") 
                : (t("sessions.dialog.update_session") || "Update Session")
              }
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    
    {/* Goal Dialog */}
    {viewingGoal && (
      <EditGoalModal

        open={!!viewingGoal}
        onOpenChange={(open) => !open && setViewingGoal(null)}
        goal={viewingGoal}
        onGoalUpdated={() => {
          // Refresh goals data after goal update
          if (clientId && departmentId) {
            fetchGoals();
          }
        }}
      />
    )}
  </>
  );
}