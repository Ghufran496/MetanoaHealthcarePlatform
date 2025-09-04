import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target } from "lucide-react";
import overviewData from "./overview-data.json";
import { useClientData } from "@/hooks/useClientData";

// Types defined locally within the file
interface Goal {
  id: string;
  title: string;
  departmentId: number;
  departmentName: string;
  gasScore: number;
  targetScore: number;
  minScore: number;
  maxScore: number;
  timeline: number;
  lastUpdated: string;
}

interface GoalProgressProps {
  clientId?: number | null;
}

// GAS Score Range Constants
const GAS_RANGES = {
  SIGNIFICANTLY_EXCEEDED: { min: 60, max: 70, label: "Significantly Exceeded" },
  MODERATELY_EXCEEDED: { min: 50, max: 59, label: "Moderately Exceeded" },
  GOAL_ACHIEVED: { min: 50, max: 50, label: "Goal Achieved" },
  APPROACHING_GOAL: { min: 40, max: 49, label: "Approaching Goal" },
  REQUIRES_SUPPORT: { min: 30, max: 39, label: "Requires Support" }
};

// Helper function to get status from GAS score
const getStatusFromGAS = (gasScore: number): string => {
  if (gasScore >= 60) return GAS_RANGES.SIGNIFICANTLY_EXCEEDED.label;
  if (gasScore >= 50) return GAS_RANGES.MODERATELY_EXCEEDED.label;
  if (gasScore === 50) return GAS_RANGES.GOAL_ACHIEVED.label;
  if (gasScore >= 40) return GAS_RANGES.APPROACHING_GOAL.label;
  if (gasScore >= 30) return GAS_RANGES.REQUIRES_SUPPORT.label;
  return GAS_RANGES.REQUIRES_SUPPORT.label; // fallback
};

// Helper function to get color from GAS score
const getStatusColor = (gasScore: number): string => {
  if (gasScore >= 60) return 'bg-green-500'; // Significantly/Moderately Exceeded
  if (gasScore === 50) return 'bg-blue-500'; // Goal Achieved
  if (gasScore >= 40) return 'bg-yellow-500'; // Approaching Goal
  return 'bg-red-500'; // Requires Support
};

// Progress Bar Component (inline within the same file)
const ProgressBar: React.FC<{
  currentScore: number;
  targetScore: number;
  minScore: number;
  maxScore: number;
  status: string;
  t: any;
}> = ({ currentScore, targetScore, minScore, maxScore, status, t }) => {
  const totalRange = maxScore - minScore;
  const currentPosition = ((currentScore - minScore) / totalRange) * 100;
  const targetPosition = ((targetScore - minScore) / totalRange) * 100;

  const getProgressBarColor = (gasScore: number): string => {
    if (gasScore >= 60) return 'bg-green-500'; // Significantly/Moderately Exceeded
    if (gasScore === 50) return 'bg-blue-500'; // Goal Achieved
    if (gasScore >= 40) return 'bg-yellow-500'; // Approaching Goal
    return 'bg-red-500'; // Requires Support
  };

  return (
    <div className="space-y-2">
      <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
        {/* Progress bar */}
        <div 
          className={`h-full ${getProgressBarColor(currentScore)} transition-all duration-300 ease-in-out`}
          style={{ width: `${Math.min(currentPosition, 100)}%` }}
        />
        
        {/* Target marker */}
        <div 
          className="absolute top-0 w-0.5 h-full bg-black"
          style={{ left: `${Math.min(targetPosition, 100)}%` }}
        />
        
        {/* Target label */}
        <div 
          className="absolute -top-6 text-xs font-medium"
          style={{ left: `${Math.min(targetPosition, 100)}%`, transform: 'translateX(-50%)' }}
        >
          {targetScore} ({t('clientProfile.goalProgress.target')})
        </div>
      </div>
      
      {/* GAS score, status, and scale markings all on the same line */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{minScore}</span>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 rounded-md bg-gray-200 text-gray-700 font-medium">
            GAS: {currentScore}
          </span>
          <span className="text-gray-900 font-medium">
            {status}
          </span>
        </div>
        <span className="text-muted-foreground">{maxScore}</span>
      </div>
    </div>
  );
};

// Goal Card Component (inline within the same file)
const GoalCard: React.FC<{ goal: Goal; t: any }> = ({ goal, t }) => {
  return (
    <Card className="w-full">
      <CardContent className="px-3 py-0">
        <div className="mb-2">
          <h4 className="font-medium text-sm text-gray-900">
            {goal.title}
          </h4>
        </div>
        
        <ProgressBar
          currentScore={goal.gasScore}
          targetScore={goal.targetScore}
          minScore={goal.minScore}
          maxScore={goal.maxScore}
          status={getStatusFromGAS(goal.gasScore)}
          t={t}
        />
      </CardContent>
    </Card>
  );
};

// Main Goal Progress Component
const GoalProgress: React.FC<GoalProgressProps> = ({ clientId }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'ongoing' | 'completed'>('ongoing');
  const { clientData, loading, error } = useClientData(clientId || null);

  // Debug logging
  console.log('GoalProgress - clientId:', clientId);
  console.log('GoalProgress - clientData:', clientData);
  console.log('GoalProgress - loading:', loading);
  console.log('GoalProgress - error:', error);

  // Get goals data from overview-data.json
  const goalsData = overviewData.goals;
  const currentGoals = goalsData[activeTab];

  // Helper function to get department name from ID
  const getDepartmentName = (departmentId: number, fallbackName: string): string => {
    // Debug logging
    console.log('Looking for departmentId:', departmentId);
    console.log('Available departments:', clientData?.departments);
    
    const department = clientData?.departments?.find(d => d.id === departmentId);
    console.log('Found department:', department);
    
    // Return real department name if found, otherwise use fallback
    return department?.name || fallbackName;
  };

  // Group goals by department name
  const groupedGoals = currentGoals.reduce((groups, goal) => {
    const deptName = getDepartmentName(goal.departmentId, goal.departmentName);
    if (!groups[deptName]) {
      groups[deptName] = [];
    }
    groups[deptName].push(goal);
    return groups;
  }, {} as Record<string, Goal[]>);

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
                <div className="text-center py-8 text-muted-foreground">
        {t('clientProfile.goalProgress.loading')}
      </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
                <div className="text-center py-8 text-red-500">
        {t('clientProfile.goalProgress.error', { error })}
      </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full [&_.p-6]:p-0">
      <CardHeader className="pb-0">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="w-5 h-5 text-blue-600" />
          {t('clientProfile.goalProgress.title')}
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {/* Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('ongoing')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'ongoing'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t('clientProfile.goalProgress.tabs.ongoing')}
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'completed'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {t('clientProfile.goalProgress.tabs.completed')}
          </button>
        </div>

        {/* Goals List */}
        <div className="space-y-3">
          {Object.entries(groupedGoals).map(([department, goals]) => (
            <div key={department} className="space-y-2">
              {/* Department Sub-heading */}
              <h5 className="text-sm font-semibold text-gray-700 px-1">
                {department}
              </h5>
              {/* Goals for this department */}
              {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} t={t} />
              ))}
            </div>
          ))}
          
          {currentGoals.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              {t('clientProfile.goalProgress.noGoals', { tab: activeTab })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default GoalProgress;
