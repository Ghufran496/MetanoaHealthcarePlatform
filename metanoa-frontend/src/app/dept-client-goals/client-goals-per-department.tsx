import React, { useState, useEffect } from "react";
import { Plus, FileText, RefreshCw, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddGoalModal } from "@/app/dept-client-goals/add-goal";
import { EditGoalModal } from "@/app/dept-client-goals/edit-goal";
import { useTranslation } from "react-i18next";
import { ChartLineLabel } from "@/components/charts-graphs/line-chart-label";
import { formatDate } from "@/lib/utils";
import { ThreeDotsMenu } from "@/components/three-dots-menu";
import { GoalCard } from "@/components/goals/GoalCard";

// Type definition for goals
interface Goal {
  id: string;
  title: string;
  clientGoal: string;
  description: string;
  status: string;
  currentGas: number;
  targetGas: number;
  actualGas: number;
  importance: number;
  difficulty: number;
  weight: number;
  nextAssessment: string;
  currentGasDate?: string;
  targetGasDate?: string;
  actualGasDate?: string;
  assessmentDone?: string | null;
  // Goal lifecycle fields
  goalStatus?: 'draft' | 'ongoing' | 'completed';
  startedAt?: string;
  assessments?: any[];
}

interface GoalsClientProfileDepartmentsProps {
  clientId: number | null;
  departmentId: number;
}

export default function GoalsClientProfileDepartments({ clientId, departmentId }: GoalsClientProfileDepartmentsProps) {
  const { t } = useTranslation();
  
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [goalsList, setGoalsList] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canAddGoals, setCanAddGoals] = useState(false);
  const [graphRefreshTrigger, setGraphRefreshTrigger] = useState(0);
  

  // Fetch goals from API
  const fetchGoals = async () => {
    if (!clientId || !departmentId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/client/${clientId}/department/${departmentId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch goals');
      }

      if (data.success) {
        let goals = data.data.goals || [];
        
        console.log('Goals loaded:', goals);
        
        setGoalsList(goals);
        setCanAddGoals(data.data.authDeptId === departmentId);
      } else {
        throw new Error(data.message || 'Failed to fetch goals');
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch goals');
      setCanAddGoals(false);
    } finally {
      setLoading(false);
    }
  };

  // Function to determine goal status based on available data
  const getGoalStatus = (goal: Goal): 'draft' | 'ongoing' | 'completed' => {
    // If goalStatus is explicitly set, use it
    if (goal.goalStatus) {
      return goal.goalStatus;
    }
    
    // Otherwise, determine status based on data:
    // - If no assessments exist and no startedAt date, it's a draft
    // - If assessments exist or has startedAt date, it's ongoing
    // - For now, we'll treat goals with assessments as ongoing
    //   and goals without assessments as draft (unless they have other indicators)
    
    if (goal.assessments && goal.assessments.length > 0) {
      return 'ongoing';
    }
    
    // Check if goal has been started (has startedAt date or other indicators)
    if (goal.startedAt || goal.assessmentDone) {
      return 'ongoing';
    }
    
    // Default to draft for new goals
    return 'draft';
  };

  // Load goals on component mount and when clientId or departmentId changes
  useEffect(() => {
    fetchGoals();
  }, [clientId, departmentId]);

  // Auto-open edit modal when selectedGoal changes
  useEffect(() => {
    if (selectedGoal) {
      setEditModalOpen(true);
    }
  }, [selectedGoal]);

  // Add handlers for delete and duplicate
  const deleteGoal = async (goalId: string) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/goal/${goalId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
        }
      }
    );
    const data = await response.json();
    
    // Only update UI if deletion was successful
    if (data.success) {
      await fetchGoals();
      setGraphRefreshTrigger(prev => prev + 1);
    }
    
    // Return the API response so useDeleteConfirmation can handle it
    return data;
  } catch (error) {
    // Return a properly structured error response
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to delete goal',
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
};

  const handleDeleteGoal = (goalId: string) => {
    void deleteGoal(goalId);
  };



  // Handle goal actions
  const handleEditGoal = (goalId: string) => {
    const goal = goalsList.find(g => g.id === goalId);
    if (goal) {
      setSelectedGoal(goal);
      setEditModalOpen(true);
    }
  };



  // Handle modal close and refresh goals
  const handleAddModalClose = () => {
    setAddModalOpen(false);
    // Refresh goals after adding new ones
    fetchGoals();
  };

  // Handle goal update from edit modal
  const handleGoalUpdated = (updatedGoal: Goal) => {
    setGoalsList(prev => 
      prev.map(goal => 
        goal.id === updatedGoal.id ? updatedGoal : goal
      )
    );
  };

  // Handle modal close (no need to fetch goals anymore)
  const handleEditModalClose = () => {
    setEditModalOpen(false);
    setSelectedGoal(null);
    setGraphRefreshTrigger(prev => prev + 1); // Increment to trigger refresh
  };

  // Loading state
  if (loading) {
    return (
      <div className="w-full max-w-full pt-4 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-xl font-semibold">{t("goals.title")}</h4>
          <Button disabled>
            <Plus className="w-4 h-4 mr-2" />
            {t("goals.add_goal")}
          </Button>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">{t("goals.loading")}</div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="w-full max-w-full pt-4 pb-4">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-xl font-semibold">{t("goals.title")}</h4>
          <Button onClick={() => setAddModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            {t("goals.add_goal")}
          </Button>
        </div>
        <div className="flex flex-col items-center justify-center py-8 space-y-4">
          <div className="text-red-500">{t("common.error_prefix")} {error}</div>
          <Button variant="outline" onClick={fetchGoals}>
            {t("common.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full pt-4 pb-4">
      {/* Header with Add Goal button */}
      <div className="flex items-center justify-between mb-6">
                      <h4 className="text-xl font-semibold">{t("goals.title")}</h4>
        <Button onClick={() => setAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          {t("goals.add_goal")}
        </Button>
      </div>

      {/* Goals section - single column layout */}
      <div className="space-y-4">
        {goalsList.length > 0 && (
          <>
            {/* Goal Progress Chart */}
            <div className="mt-4">
              <ChartLineLabel 
                clientId={clientId!} 
                departmentId={departmentId}
                refreshTrigger={graphRefreshTrigger}
              />
            </div>

            {/* Goal cards */}
            {goalsList.map((goal, idx) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                mode="interactive"
                onClick={(goal) => {
                  console.log('Goal tab onClick called for goal:', goal.id);
                  console.log('Current selectedGoal before setting:', selectedGoal);
                  setSelectedGoal(goal);
                  console.log('selectedGoal set to:', goal);
                }}
                onEdit={(goal) => handleEditGoal(goal.id)}
                onDelete={(goal) => deleteGoal(goal.id)}
                className="mb-4"
              />
            ))}
          </>
        )}

        {/* Empty state */}
        {goalsList.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="text-muted-foreground text-center">
              <p className="text-lg font-medium">{t("goals.empty_state")}</p>
              
            </div>
            
          </div>
        )}
      </div>
      
      {/* Modals for adding and editing goals */}
      {addModalOpen && (
        <AddGoalModal 
          open={addModalOpen}
          onOpenChange={setAddModalOpen}
          clientId={clientId} 
          departmentId={departmentId}
          onGoalsAdded={fetchGoals}
        />
      )}
      {/* Edit modal with updated props */}
      {editModalOpen && selectedGoal && (
        <EditGoalModal 
          open={editModalOpen}
          onOpenChange={(isOpen) => {
            console.log('EditGoalModal onOpenChange called with:', isOpen);
            if (!isOpen) {
              console.log('Dialog closing, resetting selectedGoal to null');
              // Reset selectedGoal when dialog closes
              setSelectedGoal(null);
            }
            setEditModalOpen(isOpen);
          }}
          goal={selectedGoal} 
          onGoalUpdated={handleGoalUpdated}
          onClose={() => setGraphRefreshTrigger(prev => prev + 1)}
          onDataChanged={() => setGraphRefreshTrigger(prev => prev + 1)}
        />
      )}
    </div>
  );
}