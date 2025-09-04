import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { EditGoalModal } from "../dept-client-goals/edit-goal";
import { 
  SessionFormLayout, 
  RichTextEditorCard,
  SessionGoalSelection 
} from "@/components/sessions";
import { EventDateTimePicker } from "@/components/ui/event-date-time-picker";
import { InsuranceBadge, type InsuranceStatus } from "@/components/ui/insurance-badge";
import { Button } from "@/components/ui/button";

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

interface AddSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: () => void;
  clientId: number | null; // Add clientId prop
  departmentId: number; // Add departmentId prop
}

export function AddSessionDialog({ 
  open, 
  onOpenChange, 
  onSubmit,
  clientId,
  departmentId 
}: AddSessionDialogProps) {
  // Add translation hook
  const { t } = useTranslation();
  
  // State for form fields
  const [sessionDescription, setSessionDescription] = useState("");
  
  // State for selected goals
  const [selectedGoalIds, setSelectedGoalIds] = useState<string[]>([]);
  
  // State for edit goal dialog
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  
  // State for session scheduling
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  
  // Add state for form submission
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add state for plan generation
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Mock insurance status - in real app this would come from API
  const [insuranceStatus, setInsuranceStatus] = useState<InsuranceStatus>("approved");

  // Add state for goals data
  const [goalsData, setGoalsData] = useState<Goal[]>([]);
  const [isLoadingGoals, setIsLoadingGoals] = useState(false);
  const [goalsError, setGoalsError] = useState<string | null>(null);

  // Add state reset function
  const resetFormState = () => {
    setSessionDescription("");
    setSelectedGoalIds([]);
    setEditingGoal(null);
    setSelectedDate(undefined);
    setStartTime("");
    setEndTime("");
    setInsuranceStatus("approved");
    setGoalsData([]);
    setIsLoadingGoals(false);
    setGoalsError(null);
  };

  // Add immediate state reset when dialog opens
  useEffect(() => {
    if (open) {
      // IMMEDIATELY reset all form state to prevent showing old data
      resetFormState();
      
      // Then fetch goals if clientId and departmentId are available
      if (clientId && departmentId) {
        fetchGoals();
      }
    }
  }, [open, clientId, departmentId]);

  // Add state cleanup when dialog closes
  useEffect(() => {
    if (!open) {
      // Clean up state when dialog closes
      resetFormState();
    }
  }, [open]);

  // Add function to fetch goals
  const fetchGoals = async () => {
    if (!clientId || !departmentId) return;
    
    setIsLoadingGoals(true);
    setGoalsError(null);
    
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');
      const response = await fetch(
        `${baseUrl}/goal/client/${clientId}/department/${departmentId}?status=1`,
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

  // Fetch goals when dialog opens or when clientId/departmentId changes
  useEffect(() => {
    if (open && clientId && departmentId) {
      fetchGoals();
    }
  }, [open, clientId, departmentId]);

  // Cleanup function to reset state when dialog closes
  const handleDialogClose = () => {
    // Reset form state when dialog closes
    setSessionDescription("");
    setSelectedGoalIds([]);
    setSelectedDate(undefined);
    setStartTime("");
    setEndTime("");
    setEditingGoal(null);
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
  const handleViewGoal = (goal: Goal) => {
    setEditingGoal(goal);
  };

  // Handle close edit goal dialog
  const handleCloseEditGoal = () => {
    setEditingGoal(null);
  };

  // Handle generating plan from selected goals
  const handleGeneratePlanFromGoals = async () => {
    if (selectedGoalIds.length === 0) return;
    
    setIsGeneratingPlan(true);
    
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
      setIsGeneratingPlan(false);
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!clientId) {
      console.error('Client ID is required for session submission');
      return;
    }

    setIsSubmitting(true);

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const accessToken = sessionStorage.getItem('access_token');

      // Prepare the session data
      const sessionData = {
        selectedDate: selectedDate
          ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`
          : undefined,
        startTime,
        endTime,
        sessionDescription,
        selectedGoals: selectedGoalIds
      };

      console.log(sessionData)

      const response = await fetch(`${baseUrl}/session/${clientId}/${departmentId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(sessionData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Session created successfully:', result);

      if (onSubmit) {
        onSubmit();
      }
      handleDialogClose();
    } catch (error) {
      console.error('Error creating session:', error);
      // You might want to show an error message to the user here
      // For example, you could add a state for error handling and display it in the UI
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    handleDialogClose();
  };

  // Use the fetched goals data instead of the JSON import
  const allGoals = goalsData;
  
  // Check if form is valid
  const isFormValid = startTime && endTime && sessionDescription && sessionDescription !== '<p></p>' && sessionDescription !== '';
  
  return (
    <>
      <SessionFormLayout
        open={open}
        onOpenChange={onOpenChange}
        title={t("sessions.add_session")}
        submitButtonText={isSubmitting ? 'Submitting...' : t("sessions.dialog.add_session")}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitDisabled={!isFormValid || isSubmitting}
        badge={<InsuranceBadge status={insuranceStatus} />}
        sessionStatus="draft" // Add session is always draft
      >
        {/* Date & Time Section */}
        <div className="[&>*]:overflow-wrap-normal">
          <EventDateTimePicker
            selectedDate={selectedDate}
            startTime={startTime}
            endTime={endTime}
            onDateChange={setSelectedDate}
            onStartTimeChange={setStartTime}
            onEndTimeChange={setEndTime}
          />
        </div>

        {/* Goal Selection Section */}
        <SessionGoalSelection
          goals={allGoals}
          selectedGoalIds={selectedGoalIds}
          onGoalSelectionChange={handleGoalSelection}
          onViewGoal={handleViewGoal}
          isLoading={isLoadingGoals}
          error={goalsError}
        />

        {/* Session Plan Section */}
        <RichTextEditorCard
          title={t("sessions.plan.title")}
          value={sessionDescription}
          onChange={setSessionDescription}
          placeholder="Select one or more goals you want to address in this session and click on Generate Plan from Goals"
          aiButtonLabel={t("sessions.plan.generate_from_goals")}
          onAiClick={handleGeneratePlanFromGoals}
          aiButtonDisabled={selectedGoalIds.length === 0 || isLoadingGoals}
          aiButtonLoading={isGeneratingPlan}
        />
      </SessionFormLayout>
      
      {/* Edit Goal Dialog */}
      {editingGoal && (
        <EditGoalModal

          open={!!editingGoal}
          onOpenChange={(open) => !open && setEditingGoal(null)}
          goal={editingGoal}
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