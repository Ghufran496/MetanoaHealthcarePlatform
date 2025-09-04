import React from "react";
import { RefreshCw, CheckCircle, FileText } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { ThreeDotsMenu } from "@/components/three-dots-menu";

// Goal interface to match the data structure used in the application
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

interface GoalCardProps {
  goal: Goal;                           // Full goal object
  mode: 'interactive' | 'display';      // Conditional rendering mode
  onClick?: (goal: Goal) => void;       // Only for interactive mode
  onEdit?: (goal: Goal) => void;        // Only for interactive mode  
  onDelete?: (goal: Goal) => void;      // Only for interactive mode
  className?: string;                    // Custom styling
}

// Helper function to determine goal status (same logic as in goal tab)
const getGoalStatus = (goal: Goal): 'draft' | 'ongoing' | 'completed' => {
  // If goalStatus is explicitly set, use it
  if (goal.goalStatus) {
    return goal.goalStatus;
  }
  
  // Otherwise, determine status based on data:
  // - If no assessments exist and no startedAt date, it's a draft
  // - If assessments exist or has startedAt date, it's ongoing
  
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

export const GoalCard: React.FC<GoalCardProps> = ({
  goal,
  mode,
  onClick,
  onEdit,
  onDelete,
  className
}) => {
  const { t } = useTranslation();
  
  // Conditional rendering logic
  const isInteractive = mode === 'interactive';
  const showActions = isInteractive && (onEdit || onDelete);
  
  // Translation labels
  const labels = {
    weight: t("goals.labels.weight"),
    currentGas: t("goals.labels.baseline_gas"),
    targetGas: t("goals.labels.target_gas"),
    actualGas: t("goals.labels.actual_gas"),
    status: {
      draft: t("goals.status.draft"),
      ongoing: t("goals.status.ongoing"),
      completed: t("goals.status.completed")
    }
  };
  
  // Conditional click handler
  const handleClick = () => {
    console.log('GoalCard clicked:', { isInteractive, hasOnClick: !!onClick, goalId: goal.id });
    if (isInteractive && onClick) {
      console.log('Calling onClick handler for goal:', goal.id);
      onClick(goal);
    }
  };
  
  // Conditional CSS classes
  const cardClasses = cn(
    "bg-card border border-border rounded-lg p-4",
    isInteractive && "cursor-pointer hover:shadow-md transition-shadow",
    className
  );
  
  console.log('GoalCard render:', { 
    isInteractive, 
    cardClasses, 
    hasOnClick: !!onClick,
    goalId: goal.id 
  });
  
  return (
    <div className={cardClasses} onClick={handleClick}>
      {/* Desktop layout: title/description and metrics in same row */}
      <div className="!flex !flex-col lg:!flex-row lg:!items-start lg:!justify-between">
        {/* Goal title and description */}
        <div className="!flex-1 !mb-4 lg:!mb-0">
          <div className="flex items-start mb-3">
            <h3 className="text-base font-semibold flex-1" title={goal.title}>
              {goal.title || ''}
            </h3>
          </div>
          <p className="text-muted-foreground text-sm" title={goal.description}>
            {goal.description || ''}
          </p>
        </div>
        
        {/* GAS metrics and goal properties in toggle group style */}
        <div className="!flex !flex-col !items-start !space-y-2 lg:!ml-4">
          {/* Row 1: GAS Metrics with Weight first */}
          <div className="flex items-center h-8 bg-white rounded-md p-1 border border-border">
            <div className="flex items-center px-3 py-1 text-xs font-medium text-muted-foreground">
              <span>{labels.weight}</span>
              <span className="ml-1 text-foreground font-semibold">
                {isNaN(goal.weight) ? '-' : goal.weight}
              </span>
            </div>
            <div className="w-px h-4 bg-border mx-1"></div>
            <div className="flex items-center px-3 py-1 text-xs font-medium text-muted-foreground">
              <span>{labels.currentGas}</span>
              <span className="ml-1 text-foreground font-semibold">
                {isNaN(goal.currentGas) ? '-' : goal.currentGas}
              </span>
            </div>
            <div className="w-px h-4 bg-border mx-1"></div>
            <div className="flex items-center px-3 py-1 text-xs font-medium text-muted-foreground">
              <span>{labels.targetGas}</span>
              <span className="ml-1 text-foreground font-semibold">
                {isNaN(goal.targetGas) ? '-' : goal.targetGas}
              </span>
            </div>
          </div>
          
          {/* Row 2: Assessment Information with Actual GAS first */}
          <div className="flex items-center h-8 bg-white rounded-md p-1 border border-border">
            <div className="flex items-center px-3 py-1 text-xs font-medium text-muted-foreground">
              <span>{labels.actualGas}</span>
              <span className="ml-1 text-foreground font-semibold">
                {isNaN(goal.actualGas) ? '-' : goal.actualGas}
              </span>
            </div>
            <div className="w-px h-4 bg-border mx-1"></div>
            <div className="flex items-center px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1">
                {getGoalStatus(goal) === 'draft' ? (
                  <>
                    <FileText className="h-3 w-3 text-blue-500" />
                    {labels.status.draft}
                  </>
                ) : getGoalStatus(goal) === 'ongoing' ? (
                  <>
                    <RefreshCw className="h-3 w-3 text-green-500" />
                    {labels.status.ongoing}
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-3 w-3 text-purple-500" />
                    {labels.status.completed}
                  </>
                )}
              </span>
            </div>
          </div>
        </div>
        
        {/* Conditional actions menu - positioned on the right after segments */}
        {showActions && (
          <div className="flex items-start lg:ml-2" onClick={(e) => e.stopPropagation()}>
            <ThreeDotsMenu 
              onEdit={onEdit ? () => onEdit(goal) : undefined}
              onDelete={onDelete ? () => onDelete(goal) : undefined}
              itemId={goal.id}
              item={goal}
              showEdit={!!onEdit}
              showDelete={!!onDelete}
              dialogType={getGoalStatus(goal)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

