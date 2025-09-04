import React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "react-i18next";

// Goal interface based on the existing structure
interface Goal {
  id: string;
  title: string;
  identifiedNeed?: string;
  strategies?: string;
  domain?: string[];
  reasoning?: string;
}

interface SessionGoalSelectionProps {
  goals: Goal[];
  selectedGoalIds: string[];
  onGoalSelectionChange: (goalId: string, checked: boolean) => void;
  onViewGoal: (goal: Goal) => void;
  disabled?: boolean;
  showOnlySelected?: boolean; // New prop to control display mode
  onShowAllGoals?: () => void; // New prop to handle "See all goals" click
  isLoading?: boolean; // Loading state for goals
  error?: string | null; // Error state for goals
}

// Simplified goal selection card component
const GoalSelectionCard = ({ 
  goal, 
  isSelected, 
  onSelectionChange,
  onViewGoal,
  disabled = false,
  isEven = false
}: { 
  goal: Goal; 
  isSelected: boolean; 
  onSelectionChange: (goalId: string, checked: boolean) => void;
  onViewGoal: (goal: Goal) => void;
  disabled?: boolean;
  isEven?: boolean;
}) => {
  // Handle card click to toggle selection
  const handleCardClick = () => {
    if (!disabled) {
      onSelectionChange(goal.id, !isSelected);
    }
  };

  // Handle view goal button click
  const handleViewGoalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onViewGoal(goal);
  };

  return (
    <div 
      className={`border-l-2 py-2 px-3 cursor-pointer transition-colors group ${
        isSelected 
          ? 'border-l-primary bg-primary/10' 
          : `border-l-gray-400 ${isEven ? 'bg-white/80' : 'bg-gray-50/80'} hover:bg-gray-100/90`
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={handleCardClick}
    >
      <div className="flex items-center gap-3 relative">
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox 
            id={goal.id}
            checked={isSelected}
            onCheckedChange={(checked) => onSelectionChange(goal.id, checked as boolean)}
            className="mt-0"
            disabled={disabled}
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-normal text-foreground leading-tight line-clamp-2" style={{ fontSize: 'calc(var(--font-size-sm) * var(--font-size-multiplier))' }}>
            {goal.title}
          </h3>
        </div>
        <div onClick={handleViewGoalClick} className="absolute right-0 top-0 bottom-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs px-3 py-1 h-full text-muted-foreground hover:text-foreground bg-background/80 backdrop-blur-sm"
            disabled={disabled}
          >
            View Goal
          </Button>
        </div>
      </div>
    </div>
  );
};

export function SessionGoalSelection({ 
  goals, 
  selectedGoalIds, 
  onGoalSelectionChange, 
  onViewGoal,
  disabled = false,
  showOnlySelected = false,
  onShowAllGoals,
  isLoading = false,
  error = null
}: SessionGoalSelectionProps) {
  const { t } = useTranslation();

  // Filter goals based on display mode
  const displayGoals = showOnlySelected 
    ? goals.filter(goal => selectedGoalIds.includes(goal.id))
    : goals;

  return (
    <div className="space-y-3">
      <div className="rounded-lg min-w-0">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-semibold text-foreground">
            {showOnlySelected ? t("sessions.goal_selection.selected_goals") : t("sessions.goal_selection.goals_to_cover")}
          </h4>
        </div>
        
        {/* Loading and error states */}
        {isLoading && (
          <div className="text-center text-muted-foreground py-4">
            <p className="text-sm">Loading goals...</p>
          </div>
        )}
        
        {error && !isLoading && (
          <div className="text-center text-destructive py-4">
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        {/* Goal selection cards */}
        {!isLoading && !error && (
          <div className="space-y-1">
            {displayGoals.map((goal, index) => (
              <GoalSelectionCard
                key={goal.id}
                goal={goal}
                isSelected={selectedGoalIds.includes(goal.id)}
                onSelectionChange={onGoalSelectionChange}
                onViewGoal={onViewGoal}
                disabled={disabled}
                isEven={index % 2 === 0}
              />
            ))}
            
            {displayGoals.length === 0 && (
              <div className="text-center text-muted-foreground py-2">
                <p className="text-sm">
                  {showOnlySelected 
                    ? t("goals.no_selected_goals", "No goals selected") 
                    : t("goals.no_goals_available", "No goals available")
                  }
                </p>
              </div>
            )}
          </div>
        )}

        {/* Show "See all goals" link when in selected-only mode */}
        {!isLoading && !error && showOnlySelected && goals.length > selectedGoalIds.length && onShowAllGoals && (
          <div className="mt-3 pt-2 border-t border-border/50 flex justify-end">
            <button
              onClick={onShowAllGoals}
              className="text-sm text-muted-foreground hover:text-foreground font-medium transition-colors"
              disabled={disabled}
            >
              {t("goals.see_all_goals", "See all goals")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 