import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,  // Add this import
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, FileText } from "lucide-react";
import { cn, formatDate, formatDateTime, formatDateSmart, formatReviewDate } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Gas5PointScale } from "@/app/dept-client-goals/gas/gas-5-point-scale";
import { DataTable } from "@/components/datatable/data-table";
import { createTableConfig } from "@/components/datatable/data-table-columns";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ThreeDotsMenu } from "@/components/three-dots-menu";
import { RichTextEditorCard } from "@/components/sessions/rich-text-editor-card";
import { toast } from "sonner";
import { TrendingUp } from "lucide-react";
import { useConfirmation } from "@/hooks/use-confirmation";
import { GoalProgressChart, ChartDataPoint } from "@/components/charts-graphs/goal-progress-chart";
import { GoalCard } from "@/components/goals/GoalCard";
import { AssessmentModal } from "@/app/dept-client-assessments/do-assesment"; // adjust import if needed

interface Goal {
  id: string;
  assessment_id?: string; // Optional for assessment goals
  assessment_name?: string; // Optional assessment name for display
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
  // Assessment report fields
  assessmentReport?: string;
  identifiedNeed?: string;
  // Goal lifecycle fields
  goalStatus?: 'draft' | 'ongoing' | 'completed';
  startedAt?: string;
  assessments?: AssessmentEntry[];
  summary?: string; // Goal summary field
}

interface AssessmentEntry {
  id: string;
  date: Date | string; // Accept both Date objects and date strings
  actualGas: number;
  baselineGas?: number;  // Add this
  targetGas?: number;    // Add this
  reviewType: 'monthly' | 'quarterly' | 'other';
  comments?: string;
  createdAt: Date | string; // Accept both Date objects and date strings
}

// Interface for goal scores API response
interface GoalScores {
  goal_id: number;
  scores: {
    month: string;
    score: number;
  }[];
  baseline_t_score: number;
  target_t_score: number;
  actual_t_score: number;
}

// Chart data transformation function
const transformGoalScoresToChartData = (goalScores: GoalScores | null, generateDefaultMonths: () => string[]): ChartDataPoint[] => {
  if (!goalScores) return [];

  let months: string[];

  // Show 6 months if there are 0-1 scores
  if (goalScores.scores.length <= 1) {
    months = generateDefaultMonths();
  } else {
    // Use months from existing scores when there are 2 or more
    months = goalScores.scores.map((score: any) => score.month);
  }

  // Map months to chart data points
  return months.map(month => {
    const score = goalScores.scores.find((s: any) => s.month === month);
    return {
      month,
      actual: score?.score ?? null,
      baseline: goalScores.baseline_t_score,
      target: goalScores.target_t_score,
    };
  }).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());
};

// Define columns for the DataTable
const useAssessmentColumns = (onDelete: (id: string) => void, goalStatus: 'draft' | 'ongoing' | 'completed', t: any) => {
  // Base columns that are always shown
  const baseColumns: ColumnDef<AssessmentEntry>[] = [
    {
      accessorKey: "reviewType",
      header: t("goals.review.type"),
      cell: ({ row }) => {
        const reviewType = row.getValue("reviewType") as string;
        return (
          <Badge 
            variant="secondary" 
            className={reviewType === 'monthly' 
              ? 'bg-blue-100 text-blue-800 hover:bg-blue-100' 
              : reviewType === 'quarterly'
              ? 'bg-green-100 text-green-800 hover:bg-green-100'
              : 'bg-gray-100 text-gray-800 hover:bg-gray-100'
            }
          >
            {reviewType}
          </Badge>
        );
      },
    },
    {
      accessorKey: "date",
      header: t("goals.review.date"),
      cell: ({ row }) => {
        const dateValue = row.getValue("date");
        // Handle both Date objects and date strings safely
        let displayDate: string;
        if (dateValue instanceof Date) {
          displayDate = formatReviewDate(dateValue);
        } else if (typeof dateValue === 'string') {
          // Convert string to Date and format it
          const date = new Date(dateValue);
          if (!isNaN(date.getTime())) {
            displayDate = formatReviewDate(dateValue);
          } else {
            displayDate = 'Invalid Date';
          }
        } else {
          displayDate = 'No Date';
        }
        return <span className="text-sm">{displayDate}</span>;
      },
    },
    {
      accessorKey: "baselineGas",
      header: t("goals.review.baseline"),
      cell: ({ row }) => {
        const baseline = row.getValue("baselineGas") as number;
        return <span className="font-medium">{baseline ?? '-'}</span>;
      },
    },
    {
      accessorKey: "targetGas",
      header: t("goals.review.target"),
      cell: ({ row }) => {
        const target = row.getValue("targetGas") as number;
        return <span className="font-medium">{target ?? '-'}</span>;
      },
    },
    {
      accessorKey: "actualGas",
      header: t("goals.review.actual"),
      cell: ({ row }) => {
        const actual = row.getValue("actualGas") as number;
        return <span className="font-medium">{actual ?? '-'}</span>;
      },
    },
    {
      accessorKey: "comments",
      header: t("goals.review.comments"),
      cell: ({ row }) => {
        const comments = row.getValue("comments") as string;
        return (
          <span className="max-w-xs truncate text-sm">
            {comments || '-'}
          </span>
        );
      },
    },
  ];

  // Actions column - only include when goal is not completed
  if (goalStatus !== 'completed') {
    baseColumns.push({
      id: "actions",
      header: ({ column }) => (
        <div className="text-right">{t("table.actions.header")}</div>
      ),
      // Use a reusable three-dots menu like the client table for row actions
      // This provides a consistent UX and adds a Delete action with confirmation
      cell: ({ row }) => {
        const id = row.original.id;
        return (
          <ThreeDotsMenu
            itemId={id}
            showDelete={true}
            onDelete={() => onDelete(id)}
            className="flex justify-end"
            deleteConfirmationTitle={t("goals.dialogs.delete_review.title")}
            deleteConfirmationDescription={t("goals.dialogs.delete_review.description")}
            deleteItemName="review"
            isDestructive={true}
            dialogType={goalStatus} // Pass the goal status to control Cancel/Close button text
          />
        );
      },
    });
  }

  return baseColumns;
};

interface EditGoalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Goal;
  onGoalUpdated?: (updatedGoal: Goal) => void;
  onClose?: () => void;
  onDataChanged?: () => void; // Callback to notify parent about data changes
}

export function EditGoalModal({ 
  open, 
  onOpenChange, 
  goal, 
  onGoalUpdated,
  onClose,
  onDataChanged
}: EditGoalModalProps) {
  // Add translation hook
  const { t } = useTranslation();
  

  // Initialize state with goal data
  const [clientGoalText, setClientGoalText] = useState(goal.clientGoal || "");
  const [smartGoalText, setSmartGoalText] = useState(goal.title || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  
  // GAS state for Current and Target
  const [currentGasValue, setCurrentGasValue] = useState("0");
  const [currentGasDate, setCurrentGasDate] = useState<Date | undefined>(new Date());
  
  const [targetGasValue, setTargetGasValue] = useState("0");
  const [targetGasDate, setTargetGasDate] = useState<Date | undefined>(() => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date;
  });

  // Goal Parameters state
  const [goalImportance, setGoalImportance] = useState("1");
  const [goalDifficulty, setGoalDifficulty] = useState("1");

  // Goal lifecycle state
  const [goalStatus, setGoalStatus] = useState<'draft' | 'ongoing' | 'completed'>('draft');
  
  // Assessment tracking state
  const [assessments, setAssessments] = useState<AssessmentEntry[]>([]);
  const [newAssessment, setNewAssessment] = useState<Partial<AssessmentEntry>>({
    reviewType: 'monthly', // Set default value
    date: new Date(), // Set default date to current date
    actualGas: 0, // Set default GAS value
    comments: '' // Set default comments
  });
  
  // Goal summary state
  const [goalSummary, setGoalSummary] = useState("");
  
  // Form validation state
  const [canStartGoal, setCanStartGoal] = useState(false);

  // Goal scores state
  const [goalScores, setGoalScores] = useState<GoalScores | null>(null);

  // Add state for modal
  const [assessmentModalOpen, setAssessmentModalOpen] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);

  // Function to reset assessment form to default values
  const resetAssessmentForm = () => {
    setNewAssessment({
      reviewType: 'monthly', // Default review type
      date: new Date(), // Default to current date
      actualGas: 0, // Default GAS value
      comments: '' // Clear comments
    });
  };

  // Function to validate setup form
  const validateSetupForm = () => {
    // Only require SMART Goal content to enable Start Goal button
    // GAS 0 is a valid value representing "Expected level"
    const isValid = Boolean(smartGoalText.trim());
    setCanStartGoal(isValid);
  };

  // Function to reset form state with new goal data
  const resetFormState = (newGoal: Goal) => {
    setClientGoalText(newGoal.clientGoal || "");
    setSmartGoalText(newGoal.title || "");
    
    setCurrentGasValue(newGoal.currentGas?.toString() || "0");
    setCurrentGasDate(newGoal.currentGasDate ? new Date(newGoal.currentGasDate) : new Date());
    
    setTargetGasValue(newGoal.targetGas?.toString() || "0");
    setTargetGasDate(newGoal.targetGasDate ? new Date(newGoal.targetGasDate) : (() => {
      const date = new Date();
      date.setMonth(date.getMonth() + 1);
      return date;
    })());
    
    const importance = newGoal.importance;
    if (importance && importance > 0) {
      setGoalImportance(importance.toString());
    } else {
      setGoalImportance("1");
    }
    
    const difficulty = newGoal.difficulty;
    if (difficulty && difficulty > 0) {
      setGoalDifficulty(difficulty.toString());
    } else {
      setGoalDifficulty("1");
    }
    
    // Set goal status and assessments
    setGoalStatus(newGoal.goalStatus || 'draft');
    
    // Convert assessment dates from strings to Date objects if needed
    const convertedAssessments = (newGoal.assessments || []).map(assessment => ({
      ...assessment,
      date: assessment.date instanceof Date ? assessment.date : new Date(assessment.date),
      createdAt: assessment.createdAt instanceof Date ? assessment.createdAt : new Date(assessment.createdAt)
    }));
    setAssessments(convertedAssessments);
    
    // Set goal summary from assessment report
    setGoalSummary(newGoal.assessmentReport || "");
    
    // Reset assessment form to default values when loading a goal
    resetAssessmentForm();
    
    // Validate if goal can be started
    validateSetupForm();
  };

  // Immediate state reset when dialog opens or goal changes
  useEffect(() => {
    if (open && goal) {
      // IMMEDIATELY reset all form state with new goal data to prevent showing old data
      resetFormState(goal);
    }
  }, [open, goal]);

  // Ensure default GAS values are set when dialog opens
  useEffect(() => {
    if (open) {
      // Set default GAS values if they haven't been set yet
      if (!currentGasValue || currentGasValue === "") {
        setCurrentGasValue("0");
      }
      if (!targetGasValue || targetGasValue === "") {
        setTargetGasValue("0");
      }
    }
  }, [open, currentGasValue, targetGasValue]);

  // Ensure assessment form is properly initialized when goal status changes to ongoing
  useEffect(() => {
    if (goalStatus === 'ongoing' && open) {
      // Reset assessment form to defaults when goal becomes ongoing and dialog is open
      resetAssessmentForm();
    }
  }, [goalStatus, open]);

  // State cleanup when dialog closes
  useEffect(() => {
    if (!open) {
      // Clean up state when dialog closes
      setClientGoalText("");
      setSmartGoalText("");
      setCurrentGasValue("0");
      setCurrentGasDate(new Date());
      setTargetGasValue("0");
      setTargetGasDate((() => {
        const date = new Date();
        date.setMonth(date.getMonth() + 1);
        return date;
      })());
      setGoalImportance("1");
      setGoalDifficulty("1");
      setGoalSummary("");
      // Reset assessment form to defaults when dialog closes
      resetAssessmentForm();
    }
  }, [open]);

  // Add this near other useEffects
  useEffect(() => {
    const fetchReviewHistory = async () => {
      if (!open || !goal.id || goalStatus === 'draft') return;

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/goal/review-history/${goal.id}`,
          {
            headers: {
              'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch review history');
        }

        if (data.success) {
          // Convert the reviews to match AssessmentEntry format
          const formattedReviews: AssessmentEntry[] = data.data.reviews.map((review: any) => ({
            id: review.id.toString(),
            date: new Date(review.reviewDate || review.createdAt), // Prioritize reviewDate since we're sorting by it
            actualGas: review.actualGas,
            baselineGas: review.baseline,
            targetGas: review.target,
            reviewType: review.reviewType as 'monthly' | 'quarterly' | 'other',
            comments: review.comments,
            createdAt: new Date(review.createdAt || review.reviewDate) // Keep createdAt for reference
          }));

          setAssessments(formattedReviews);
          setGoalSummary(data.data.summary || "");
        }
      } catch (error) {
        console.error('Error fetching review history:', error);
        toast.error("Failed to Load Review History", {
          description: error instanceof Error ? error.message : "An error occurred while loading the review history"
        });
      }
    };

    fetchReviewHistory();
  }, [open, goal.id, goalStatus]);

  // Add this effect to fetch goal scores
  useEffect(() => {
    if (open && goal.id && (goalStatus === 'ongoing' || goalStatus === 'completed')) {
      fetchGoalScores();
    }
  }, [open, goal.id, goalStatus]);

  // Calculate weight based on importance and difficulty
  const calculatedWeight = parseInt(goalImportance) * parseInt(goalDifficulty);

  // Handle importance change
  const handleImportanceChange = (value: string) => {
    setGoalImportance(value);
    validateSetupForm();
  };

  // Handle difficulty change
  const handleDifficultyChange = (value: string) => {
    setGoalDifficulty(value);
    validateSetupForm();
  };


  // Handle goal lifecycle
  const handleStartGoal = async () => {
    if (!canStartGoal) return;
    
    setIsStarting(true); // Set loading state
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/start/${goal.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          },
          body: JSON.stringify({
            client_goal: clientGoalText,
            smart_goal: smartGoalText,
            current_gas: parseInt(currentGasValue),
            current_gas_date: currentGasDate?.toISOString().split('T')[0],
            target_gas: parseInt(targetGasValue),
            target_gas_date: targetGasDate?.toISOString().split('T')[0],
            goal_importance: parseInt(goalImportance),
            goal_difficulty: parseInt(goalDifficulty),
            calculated_weight: calculatedWeight
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t("goals.errors.failed_to_start_goal_lower"));
      }

      if (data.success) {
        // Update local state
        setGoalStatus('ongoing');
        
        // Reset assessment form to defaults
        resetAssessmentForm();
        
        // Show success toast
        toast.success("Goal Started", {
          description: "The goal has been successfully started.",
        });
        
        // Notify parent component about data changes to refresh goal tab chart
        if (onDataChanged) {
          onDataChanged();
        }

        // Call the update function with updated data
        if (onGoalUpdated) {
          onGoalUpdated({
            ...goal,
            goalStatus: 'ongoing',
            startedAt: new Date().toISOString(),
            clientGoal: clientGoalText,
            title: smartGoalText,
            currentGas: parseInt(currentGasValue),
            targetGas: parseInt(targetGasValue),
            importance: parseInt(goalImportance),
            difficulty: parseInt(goalDifficulty),
            weight: calculatedWeight,
            currentGasDate: currentGasDate?.toISOString(),
            targetGasDate: targetGasDate?.toISOString()
          });
        }
      }
    } catch (error) {
      console.error('Error starting goal:', error);
              toast.error(t("goals.errors.failed_to_start_goal"), {
        description: error instanceof Error ? error.message : t("goals.errors.generic_start_goal"),
      });
    } finally {
      setIsStarting(false); // Reset loading state
    }
  };

  // Add this function near other handlers
  const handleSaveSummary = async () => {
    setIsUpdating(true);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/summary/${goal.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          },
          body: JSON.stringify({
            summary: goalSummary
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to save goal summary');
      }

      if (data.success) {
        // Update parent component if needed
        if (onGoalUpdated) {
          onGoalUpdated({
            ...goal,
            summary: goalSummary
          });
        }
        
        // Show success toast
        toast.success(t("goals.messages.goal_summary_saved"), {
          description: t("goals.messages.goal_summary_saved_description")
        });
        
        // Close the modal - let parent handle state
        onOpenChange?.(false);
      }
    } catch (error) {
      console.error('Error saving goal summary:', error);
              toast.error(t("goals.messages.failed_to_save_summary"), {
          description: error instanceof Error ? error.message : t("goals.messages.failed_to_save_summary_description")
        });
    } finally {
      setIsUpdating(false);
    }
  };

  // Confirmation hook for completing goal
  const { confirm, ConfirmationDialog } = useConfirmation({
    onConfirm: (close) => {
      handleCompleteGoal();
      close();
    },
    title: t("goals.dialogs.complete_goal.title"),
    description: t("goals.dialogs.complete_goal.description"),
    confirmButtonText: t("goals.dialogs.complete_goal.confirm"),
    dialogType: 'ongoing' // This dialog appears when completing an ongoing goal, so use 'ongoing' to show 'Close'
  });

  // Handle completing a goal
  const handleCompleteGoal = async () => {
    setIsUpdating(true);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/complete/${goal.id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t("goals.toasts.failed_to_complete_goal"));
      }

      if (data.success) {
        // Update local state
        setGoalStatus('completed');
        
        // Call the update function with updated data
        if (onGoalUpdated) {
          onGoalUpdated({
            ...goal,
            goalStatus: 'completed',
            clientGoal: clientGoalText,
            title: smartGoalText,
            currentGas: parseInt(currentGasValue),
            targetGas: parseInt(targetGasValue),
            importance: parseInt(goalImportance),
            difficulty: parseInt(goalDifficulty),
            weight: calculatedWeight,
            currentGasDate: currentGasDate?.toISOString(),
            targetGasDate: targetGasDate?.toISOString()
          });
        }
        
        // Show success toast
        toast.success(t("goals.toasts.goal_completed"), {
          description: t("goals.toasts.goal_completed_description"),
        });
        
        // Notify parent component about data changes to refresh goal tab chart
        if (onDataChanged) {
          onDataChanged();
        }
      }
    } catch (error) {
      console.error('Error completing goal:', error);
      toast.error(t("goals.toasts.failed_to_complete_goal"), {
        description: error instanceof Error ? error.message : t("goals.toasts.failed_to_complete_goal_description"),
      });
    } finally {
      setIsUpdating(false);
    }
  };


  // Handle assessment management
  const [isAddingReview, setIsAddingReview] = useState(false);

  const handleAddAssessment = async () => {
    if (!newAssessment.reviewType) return;
    
    setIsAddingReview(true); // Set loading state
    
    try {
      const localDate = newAssessment.date instanceof Date ? newAssessment.date : new Date(newAssessment.date || Date.now());
      const year = localDate.getFullYear();
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const day = String(localDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/review/${goal.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          },
          body: JSON.stringify({
            review_type: newAssessment.reviewType,
            review_date: formattedDate,
            actual_gas: newAssessment.actualGas,
            comments: newAssessment.comments?.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t("goals.toasts.failed_to_add_review"));
      }

      if (data.success) {
        // Reload review history to get the updated data in correct order
        const historyResponse = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/goal/review-history/${goal.id}`,
          {
            headers: {
              'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
            }
          }
        );

        const historyData = await historyResponse.json();

        let formattedReviews: AssessmentEntry[] = [];
        if (historyData.success) {
          // Update assessments state with fresh data from backend
          formattedReviews = historyData.data.reviews.map((review: any) => ({
            id: review.id.toString(),
            date: new Date(review.reviewDate || review.createdAt), // Prioritize reviewDate since we're sorting by it
            actualGas: review.actualGas,
            baselineGas: review.baseline,
            targetGas: review.target,
            reviewType: review.reviewType as 'monthly' | 'quarterly' | 'other',
            comments: review.comments,
            createdAt: new Date(review.createdAt || review.reviewDate) // Keep createdAt for reference
          }));

          setAssessments(formattedReviews);
          setGoalSummary(historyData.data.summary || "");
        }
        
        // Show success toast
        toast.success(t("goals.toasts.review_score_added"), {
          description: t("goals.toasts.review_score_added_description", {
            reviewType: newAssessment.reviewType,
            actualGas: newAssessment.actualGas
          }),
        });
        
        // Notify parent component about data changes to refresh goal tab chart
        if (onDataChanged) {
          onDataChanged();
        }
        
        // Reset the form
        resetAssessmentForm();
        
        // Update parent component with latest goal state to avoid reverting status
        if (onGoalUpdated) {
          onGoalUpdated({
            ...goal,
            goalStatus,
            clientGoal: clientGoalText,
            title: smartGoalText,
            currentGas: parseInt(currentGasValue),
            targetGas: parseInt(targetGasValue),
            importance: parseInt(goalImportance),
            difficulty: parseInt(goalDifficulty),
            weight: calculatedWeight,
            currentGasDate: currentGasDate?.toISOString(),
            targetGasDate: targetGasDate?.toISOString(),
            assessments: formattedReviews.length > 0 ? formattedReviews : assessments // Use the fresh data if available
          });
        }

        fetchGoalScores(); 
      }
    } catch (error) {
      console.error('Error adding review:', error);
      toast.error(t("goals.toasts.failed_to_add_review"), {
        description: error instanceof Error ? error.message : t("goals.toasts.failed_to_add_review_description"),
      });
    } finally {
      setIsAddingReview(false); // Reset loading state
    }
  };

  // Add this function inside EditGoalModal component, near other handler functions:
  const handleDeleteAssessment = async (reviewId: string) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/review/${reviewId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || t("goals.toasts.failed_to_delete_review"));
      }

      if (data.success) {
        // Reload review history
        const historyResponse = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/goal/review-history/${goal.id}`,
          {
            headers: {
              'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
            }
          }
        );

        const historyData = await historyResponse.json();

        if (historyData.success) {
          // Update assessments state with fresh data
          const formattedReviews = historyData.data.reviews.map((review: any) => ({
            id: review.id.toString(),
            date: new Date(review.reviewDate || review.createdAt), // Prioritize reviewDate since we're sorting by it
            actualGas: review.actualGas,
            baselineGas: review.baseline,
            targetGas: review.target,
            reviewType: review.reviewType as 'monthly' | 'quarterly' | 'other',
            comments: review.comments,
            createdAt: new Date(review.createdAt || review.reviewDate) // Keep createdAt for reference
          }));

          setAssessments(formattedReviews);
          setGoalSummary(historyData.data.summary || "");

          // Show success message
          toast.success(t("goals.toasts.review_deleted"), {
            description: t("goals.toasts.review_deleted_description")
          });
          
          
        }

        // Notify parent component about data changes to refresh goal tab chart
          if (onDataChanged) {
            onDataChanged();
          }

          fetchGoalScores();
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      toast.error(t("goals.toasts.failed_to_delete_review"), {
        description: error instanceof Error ? error.message : t("goals.toasts.failed_to_delete_review_description")
      });
    }
  };

  // Fetch goal scores from the server
  const fetchGoalScores = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/scores-by-goal/${goal.id}`,
        {
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          }
        }
      );

      const data = await response.json();
      if (data.success) {
        setGoalScores(data.data);
      }
    } catch (error) {
      console.error('Error fetching goal scores:', error);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    // Reset form state and close modal
    resetFormState(goal);
    // Assessment form will be reset by resetFormState which calls resetAssessmentForm
    // Let parent handle state management
    onOpenChange?.(false);
  };

  // Add this helper function at the top level
  function generateDefaultMonths() {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    // Generate 6 months (current, prev 3, next 2)
    const months = [];
    for (let i = -3; i <= 2; i++) {
      let monthIndex = currentMonth + i;
      let year = currentYear;
      
      if (monthIndex < 0) {
        monthIndex += 12;
        year--;
      } else if (monthIndex > 11) {
        monthIndex -= 12;
        year++;
      }
      
      // Create a date object for this month and format it using the localized formatter
      const monthDate = new Date(year, monthIndex, 1);
      // Use localized date format instead of hardcoded English format
      months.push(formatDate(monthDate, { formatStr: 'MMM yyyy' }));
    }
    
    return months;
  }



  // Get columns for DataTable - moved here after all functions are defined
  const columns = useAssessmentColumns(handleDeleteAssessment, goalStatus, t);

  // Remove redundant logic and use unified data transformation
  const chartData = transformGoalScoresToChartData(goalScores, generateDefaultMonths);

  // Use standardized Y-axis configuration
  const baselineScore = goalScores?.baseline_t_score ?? 0;
  const targetScore = goalScores?.target_t_score ?? 100;

  // Handler to open modal
  const handleAssessmentLinkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setSelectedFormId(goal.assessment_id || null);
    setSelectedSubmissionId(goal.response_id || null);
    setAssessmentModalOpen(true);
  };

  // Handler to close modal
  const handleAssessmentModalClose = () => {
    setAssessmentModalOpen(false);
    setSelectedFormId(null);
    setSelectedSubmissionId(null);
  };

  return (
    <Dialog 
        open={open} 
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            fetchGoalScores(); // Refresh scores before closing
            onClose?.(); // Call onClose callback
          }
          onOpenChange(isOpen);
        }}
      >
      <DialogContent className="w-[95vw] max-w-[1400px] max-h-[85vh] sm:max-h-[90vh] flex flex-col">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
            {goalStatus === 'draft' ? t("goals.status.draft") : 
             goalStatus === 'ongoing' ? t("goals.status.ongoing_goal") : 
             t("goals.status.completed")}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {goalStatus === 'draft' ? t("goals.setup.title") : 
             goalStatus === 'ongoing' ? t("goals.description.subtitle") : 
             ''}
          </DialogDescription>
        </DialogHeader>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[200px] sm:min-h-[300px]">
          <div className="space-y-4 sm:space-y-6 px-3 sm:px-4 lg:px-6">
            {/* Assessment Report Section: Hardcoded placeholder per requirements */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-900">
                {goal.description} 
                {goal.assessment_id && (
                  <>
                    {' '}from{' '}
                    <button
                      type="button"
                      onClick={handleAssessmentLinkClick}
                      className="text-blue-700 hover:text-blue-900 underline font-medium bg-transparent border-none p-0 m-0 cursor-pointer"
                    >
                      {goal.assessment_name}
                    </button>
                  </>
                )}
              </p>
            </div>
            
            {/* Goals Section */}
            <div className="space-y-4 sm:space-y-6">
              {goalStatus === 'draft' && (
                <h3 className="text-base sm:text-lg font-semibold mb-4">{t("goals.setup.section_title")}</h3>
              )}
              
              {goalStatus === 'draft' ? (
                /* Setup Mode: Editable Goals */
              <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
                {/* Goal Card 1 */}
                <div className="bg-muted p-4 rounded-lg min-w-0">
                  <h4 className="text-sm font-semibold text-gray-800 mb-3">{t("goals.setup.parent_goal")}</h4>
                  <textarea 
                    value={clientGoalText}
                      onChange={(e) => {
                        setClientGoalText(e.target.value);
                        validateSetupForm();
                      }}
                    className="w-full h-32 p-3 border border-input rounded-md bg-background text-foreground resize-none"
                    placeholder={t("goals.setup.client_goal")}
                  />
                </div>
                
                {/* Goal Card 2 */}
                <div className="bg-muted p-4 rounded-lg min-w-0">
                  <h4 className="text-sm font-semibold text-gray-800 mb-3">{t("goals.setup.smart_goal_title")}</h4>
                  <textarea 
                    value={smartGoalText}
                      onChange={(e) => {
                        setSmartGoalText(e.target.value);
                        validateSetupForm();
                      }}
                    className="w-full h-32 p-3 border border-input rounded-md bg-background text-foreground resize-none"
                    placeholder={t("goals.setup.smart_goal")}
                  />
                </div>
              </div>
              ) : (goalStatus === 'ongoing' || goalStatus === 'completed') ? (
                <GoalCard
                  goal={{
                    id: goal.id || 'temp-id',
                    title: smartGoalText,
                    clientGoal: clientGoalText,
                    description: clientGoalText,
                    status: goalStatus,
                    currentGas: parseInt(currentGasValue) || 0,
                    targetGas: parseInt(targetGasValue) || 0,
                    actualGas:  goal.actualGas || 0, // Will be calculated from assessments
                    importance: parseInt(goalImportance) || 1,
                    difficulty: parseInt(goalDifficulty) || 1,
                    weight: calculatedWeight,
                    nextAssessment: '',
                    goalStatus: goalStatus,
                    assessments: assessments
                  }}
                  mode="display"
                  className="mb-6"
                />
              ) : null}
            </div>
            
            {/* Goal Progress Chart - Visible for ongoing and completed goals */}
            {(goalStatus === 'ongoing' || goalStatus === 'completed') && (
              <div className="space-y-4 sm:space-y-6">
                <GoalProgressChart
                  data={chartData}
                  baseline={baselineScore}
                  target={targetScore}
                  title={t("goals.progress")}
                  description="Showing GAS progress over time"
                  showCard={true}
                />
              </div>
            )}
            
            {/* Review History - Visible for ongoing and completed goals */}
            {(goalStatus === 'ongoing' || goalStatus === 'completed') && (
              <div className="space-y-4 sm:space-y-6">
                <h3 className="text-base sm:text-lg font-semibold mb-4">{t("goals.review.history")}</h3>
                <DataTable
                  data={assessments}
                  columns={columns}
                  config={createTableConfig({
                    enableSearch: false,
                    enablePagination: false,
                    enableSelection: false,
                    enableColumnVisibility: false,
                    enableDragAndDrop: false,
                  })}
                />
              </div>
            )}
            
            {/* GAS Components - Current, Target, Actual */}
            <div className="space-y-4 sm:space-y-6">
              {goalStatus === 'draft' && (
                <h3 className="text-base sm:text-lg font-semibold mb-4">
                  {t("goals.setup.parameters_title")}
                </h3>
              )}
              {goalStatus === 'ongoing' && (
                <h3 className="text-base sm:text-lg font-semibold mb-4">
                  {t("goals.review.add_score")}
                </h3>
              )}
              
              {goalStatus === 'draft' ? (
                /* Setup Mode: Baseline and Target GAS only */
                <div className="space-y-6">
                  {/* GAS Components */}
                  <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
                    {/* Baseline GAS */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      <Gas5PointScale
                        selectedValue={currentGasValue}
                          onValueChange={(value) => {
                            setCurrentGasValue(value);
                            validateSetupForm();
                          }}
                        assessmentDate={currentGasDate}
                        onDateChange={setCurrentGasDate}
                        title={t("goals.labels.gas_scales.baseline")}
                      />
                    </div>
                    
                    {/* Target GAS */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      <Gas5PointScale
                        selectedValue={targetGasValue}
                          onValueChange={(value) => {
                            setTargetGasValue(value);
                            validateSetupForm();
                          }}
                        assessmentDate={targetGasDate}
                        onDateChange={setTargetGasDate}
                        title={t("goals.labels.gas_scales.target")}
                      />
                    </div>
                  </div>
                  
                  {/* Weight Settings - Importance and Difficulty */}
                  <div className="!grid !grid-cols-1 lg:!grid-cols-3 gap-6 w-full min-h-0">
                    {/* Importance */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      <h4 className="text-sm font-semibold text-gray-800 mb-3">{t("goals.labels.importance.title")}</h4>
                      <div className="space-y-2">
                        <div className="mt-2">
                          <ToggleGroup
                            type="single"
                            value={goalImportance}
                            onValueChange={(value) => {
                              if (value && value !== goalImportance) {
                                handleImportanceChange(value);
                              }
                            }}
                            variant="outline"
                            className="w-full"
                          >
                            {[0, 1, 2, 3].map((value) => (
                              <ToggleGroupItem
                                key={value}
                                value={value.toString()}
                                className="flex-1 h-10 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                              >
                                {value}
                              </ToggleGroupItem>
                            ))}
                          </ToggleGroup>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                          {goalImportance === '0' && t("goals.labels.importance.not_important")}
                          {goalImportance === '1' && t("goals.labels.importance.somewhat_important")}
                          {goalImportance === '2' && t("goals.labels.importance.important")}
                          {goalImportance === '3' && t("goals.labels.importance.very_important")}
                        </p>
                      </div>
                    </div>
                    
                    {/* Difficulty */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      <h4 className="text-sm font-semibold text-gray-800 mb-3">{t("goals.labels.difficulty.title")}</h4>
                      <div className="space-y-2">
                        <div className="mt-2">
                          <ToggleGroup
                            type="single"
                            value={goalDifficulty}
                            onValueChange={(value) => {
                              if (value && value !== goalDifficulty) {
                                handleDifficultyChange(value);
                              }
                            }}
                            variant="outline"
                            className="w-full"
                          >
                            {[0, 1, 2, 3].map((value) => (
                              <ToggleGroupItem
                                key={value}
                                value={value.toString()}
                                className="flex-1 h-10 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                              >
                                {value}
                              </ToggleGroupItem>
                            ))}
                          </ToggleGroup>
                        </div>
                        <p className="text-xs text-muted-foreground text-center">
                          {goalDifficulty === '0' && t("goals.labels.difficulty.very_easy")}
                          {goalDifficulty === '1' && t("goals.labels.difficulty.easy")}
                          {goalDifficulty === '2' && t("goals.labels.difficulty.moderate")}
                          {goalDifficulty === '3' && t("goals.labels.difficulty.difficult")}
                        </p>
                      </div>
                    </div>
                    
                    {/* Weight Display */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      <h4 className="text-sm font-semibold text-gray-800 mb-3">{t("goals.labels.weight")}</h4>
                      <div className="space-y-2">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-blue-900 mb-2">
                            {calculatedWeight}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                          ) : goalStatus === 'ongoing' ? (
                  /* Ongoing Mode: Assessment Details and GAS Control side by side */
                  <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
                    {/* Card 1: All Assessment Controls */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      {/* Match Actual GAS spacing: space-y-2 sm:space-y-3 */}
                      <div className="space-y-2 sm:space-y-3">
                        <Gas5PointScale
                          selectedValue={newAssessment.actualGas?.toString() || "0"}
                          onValueChange={(value) => setNewAssessment({
                            ...newAssessment,
                            actualGas: parseInt(value)
                          })}
                          title={t("goals.labels.actual_gas")}
                          hideDatePicker={true}
                        />

                        <div>
                          {/* Align label style with GAS toggle labels */}
                          <label className="text-xs sm:text-sm font-medium">{t("goals.review.date")}</label>
                          <div className="mt-2">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal text-sm h-10",
                                    !newAssessment.date && "text-muted-foreground"
                                  )}
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {newAssessment.date ? formatDate(newAssessment.date instanceof Date ? newAssessment.date : new Date(newAssessment.date)) : t("goals.labels.assessment_date")}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={newAssessment.date instanceof Date ? newAssessment.date : new Date(newAssessment.date || Date.now())}
                                  onSelect={(date) => setNewAssessment({
                                    ...newAssessment,
                                    date: date || new Date()
                                  })}
                                  disabled={(date) => date < new Date("1900-01-01")}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>
                        
                        <div>
                          {/* Align label style and control styling with GAS toggle group */}
                          <label className="text-xs sm:text-sm font-medium">{t("goals.review.type")}</label>
                          <div className="mt-2">
                            <ToggleGroup
                              type="single"
                              value={newAssessment.reviewType || ''}
                              onValueChange={(value) => {
                                if (value && value !== newAssessment.reviewType) {
                                  setNewAssessment({
                                    ...newAssessment,
                                    reviewType: value as 'monthly' | 'quarterly' | 'other'
                                  });
                                }
                              }}
                              variant="outline"
                              className="w-full"
                            >
                              <ToggleGroupItem 
                                value="monthly" 
                                className="flex-1 h-10 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                              >
                                {t("goals.review.types.monthly")}
                              </ToggleGroupItem>
                              <ToggleGroupItem 
                                value="quarterly" 
                                className="flex-1 h-10 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                              >
                                {t("goals.review.types.quarterly")}
                              </ToggleGroupItem>
                              <ToggleGroupItem 
                                value="other" 
                                className="flex-1 h-10 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                              >
                                {t("goals.review.types.other")}
                              </ToggleGroupItem>
                            </ToggleGroup>
                          </div>
                        </div>
                        

                      </div>
                    </div>
                    
                    {/* Card 2: Comments field */}
                    <div className="bg-muted p-4 rounded-lg min-w-0">
                      <div className="h-full flex flex-col">
                        <label className="text-xs sm:text-sm font-medium mb-2">{t("goals.review.comments")}</label>
                        <textarea
                          value={newAssessment.comments || ''}
                          onChange={(e) => setNewAssessment({
                            ...newAssessment,
                            comments: e.target.value
                          })}
                          className="flex-1 w-full p-2 border border-input rounded-md bg-background text-foreground resize-none"
                          placeholder={t("goals.review.add_comments_placeholder")}
                        />
                      </div>
                    </div>
                  </div>
                ) : goalStatus === 'completed' ? (
                  /* Completed Mode: Show TipTap Goal Summary */
                  <div className="space-y-4 sm:space-y-6">

                    <RichTextEditorCard
                      title={t("goals.goal.summary")}
                      value={goalSummary}
                      onChange={setGoalSummary}
                      placeholder={t("goals.review.add_summary_placeholder")}
                      aiButtonLabel={t("goals.buttons.generate_summary")}
                      onAiClick={async () => {
                        try {
                          setIsGeneratingSummary(true); // Set loading state
                          const response = await fetch(
                            `${import.meta.env.VITE_API_BASE_URL}/goal/generate-summary/${goal.id}`,
                            {
                              headers: {
                                'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
                              }
                            }
                          );

                          const data = await response.json();

                          if (!response.ok) {
                            throw new Error(data.message || 'Failed to generate summary');
                          }

                          if (data.success) {
                            setGoalSummary(data.data.summary);
                            toast.success(t("goals.messages.summary_generated"), {
                              description: t("goals.messages.summary_generated_description")
                            });
                          }
                        } catch (error) {
                          console.error('Error generating summary:', error);
                          toast.error(t("goals.messages.summary_generation_failed"), {
                            description: t("goals.messages.summary_generation_failed_description")
                          });
                        } finally {
                          setIsGeneratingSummary(false); // Clear loading state
                        }
                      }}
                      aiButtonLoading={isGeneratingSummary}
                    />
                  </div>
                ) : null}
            </div>
            

          </div>
        </div>
        
        {/* Fixed Footer */}

        <DialogFooter className="flex-shrink-0 px-3 sm:px-4 lg:px-6 py-4">
          <div className="flex items-center gap-3 w-full justify-between">
            {/* Left side - Only Complete Goal button for ongoing mode */}
            <div className="flex items-center">
              {goalStatus === 'ongoing' && (
                <Button
                  onClick={() => confirm()}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isUpdating}
                >
                  {isUpdating ? t("goals.actions.completing") : t("goals.actions.complete_goal")}
                </Button>
              )}
            </div>
            
            {/* Right side - All other buttons remain right-aligned */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={handleCancel}
                disabled={false}
              >
                {/* Show 'Cancel' for draft status, 'Close' for ongoing and completed status */}
                {goalStatus === 'draft' ? t("common.cancel") : t("common.close")}
              </Button>
              
              {goalStatus === 'draft' && (
                <Button
                  onClick={handleStartGoal}
                  disabled={!canStartGoal || isStarting}
                >
                  {isStarting ? t("goals.buttons.starting") : t("goals.buttons.start_goal")}
                </Button>
              )}
              
              {goalStatus === 'ongoing' && (
                <Button
                  onClick={handleAddAssessment}
                  disabled={!newAssessment.reviewType || isAddingReview}
                >
                  {isAddingReview ? t("goals.actions.adding") : t("goals.review.add_score")}
                </Button>
              )}
              
              {goalStatus === 'completed' && (
                <Button
                  onClick={handleSaveSummary}
                  disabled={isUpdating}
                >
                  {isUpdating ? t("goals.buttons.saving") : t("goals.buttons.save")}
                </Button>
              )}
            </div>

          </div>
        </DialogFooter>
      </DialogContent>
      
      {/* Confirmation Dialog for Complete Goal */}
      <ConfirmationDialog />

      {/* Assessment Modal - Add this at the bottom of your component JSX */}
      {assessmentModalOpen && selectedFormId && (
        <AssessmentModal
          open={assessmentModalOpen}
          onOpenChange={(open) => {
            if (!open) handleAssessmentModalClose();
          }}
          formId={selectedFormId}
          submissionId={selectedSubmissionId || undefined}
          additionalData={{}}
          onSuccess={() => {
            handleAssessmentModalClose();
            // Optionally refetch data here
          }}
        />
      )}
    </Dialog>
  );
}

