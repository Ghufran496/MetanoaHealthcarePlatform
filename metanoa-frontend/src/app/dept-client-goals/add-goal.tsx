import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AIButton } from "@/components/ui/ai-button";
import { Checkbox } from "@/components/ui/checkbox";

import { useTranslation } from "react-i18next";
import { SearchIcon, TargetIcon, BookOpenIcon, SparklesIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ThreeDotsMenu } from "@/components/three-dots-menu";

import { useDuplicateItem } from "@/hooks/use-duplicate-item";

import goalsData from "./goals-data.json";

// Reusable Goal Card Component
const GoalCard = ({ 
  goal, 
  isSelected, 
  onSelectionChange,
  onDelete,
  onDuplicate
}: { 
  goal: any; 
  isSelected: boolean; 
  onSelectionChange: (goalId: string, checked: boolean) => void;
  onDelete?: (goalId: string) => void;
  onDuplicate?: (goalId: string) => void;
}) => {
  const { t } = useTranslation();
  
  // Handle card click to toggle selection
  const handleCardClick = () => {
    onSelectionChange(goal.id, !isSelected);
  };

  return (
    <div 
      className={`bg-white border border-gray-200 p-4 rounded-lg min-w-0 shadow-sm cursor-pointer transition-colors ${
        isSelected ? 'ring-2 ring-gray-300 ring-opacity-30' : 'hover:bg-gray-50'
      }`}
      onClick={handleCardClick}
    >
      <div className="flex items-start gap-3">
        <div onClick={(e) => e.stopPropagation()}>
          <Checkbox 
            id={goal.id}
            checked={isSelected}
            onCheckedChange={(checked) => onSelectionChange(goal.id, checked as boolean)}
            className="mt-1"
          />
        </div>
                <div className="flex-1 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-xl font-bold text-gray-900 mb-3 -mt-1">{goal.title}</h1>
            
              {goal.identifiedNeed && goal.domain.length > 0 && goal.reasoning ? (
                <>
                  <div className="text-sm text-gray-600 mb-3 leading-loose">
                    <span className="font-bold text-gray-800 whitespace-nowrap"><SearchIcon className="w-3.5 h-3.5 text-gray-600 inline mr-1.5" />Identified Need:</span> {goal.identifiedNeed} <span className="font-bold text-gray-800 whitespace-nowrap"><TargetIcon className="w-3.5 h-3.5 text-gray-600 inline mr-1.5" />Strategies:</span> <span className="text-blue-700">{goal.strategies || '-'}</span> <span className="font-bold text-gray-800 whitespace-nowrap"><BookOpenIcon className="w-3.5 h-3.5 text-gray-600 inline mr-1.5" />Domain:</span> {goal.domain.map((domain: string, index: number) => (
                      <span key={index} className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full ml-1">{domain}</span>
                    ))}
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <SparklesIcon className="w-4 h-4 text-gray-500" />
                      <h5 className="text-sm font-semibold text-gray-500">Reasoning</h5>
                    </div>
                    <p className="text-sm text-gray-500">
                      {goal.reasoning}
                    </p>
                  </div>
                </>
              ) : (
                <div className="mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <SparklesIcon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">Reasoning</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {(!goal.reasoning || goal.reasoning === "") ? t("ai.credits_required") : goal.reasoning}
                  </span>
                </div>
              )}
            </div>
            
            {/* Three dots menu - positioned on the right */}
            <ThreeDotsMenu 
              onDelete={onDelete}
              itemId={goal.id}
              item={goal}
              showDelete={true}
              showDuplicate={false}
              dialogType="draft" // Add goal dialog is always draft
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export function AddGoalModal({ 
  open, 
  onOpenChange, 
  clientId,
  departmentId,
  onGoalsAdded 
}: { 
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: number | null;
  departmentId: number | null;
  onGoalsAdded?: () => void;
}) {
  // Add translation hook
  const { t } = useTranslation();
  
  // State for form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [customGoals, setCustomGoals] = useState<any[]>([]);
  const [matchedGoals, setMatchedGoals] = useState<any[]>([]); // New state for matched goals
  const [suggestedGoals, setSuggestedGoals] = useState<any[]>([]); // New state for suggested goals
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiCallCompleted, setApiCallCompleted] = useState(false); // Track if API call completed
  const [apiCallSuccess, setApiCallSuccess] = useState(false); // Track if API call was successful
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add loading state for the entire form
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [aiMatchedGoals, setAIMatchedGoals] = useState<any[]>([]);
  const [isLoadingAIMatchedGoals, setIsLoadingAIMatchedGoals] = useState(false);
  
  const [clinicalAssessment, setClinicalAssessment] = useState<string | null>(null);


  // Add state reset function
  const resetFormState = () => {
    setTitle("");
    setDescription("");
    setSelectedGoals([]);
    setCustomGoals([]);
    setMatchedGoals([]);
    setSuggestedGoals([]);
    setIsGenerating(false);
    setApiCallCompleted(false);
    setApiCallSuccess(false);
  };

  // Add immediate state reset when dialog opens
  useEffect(() => {
    if (open) {
      // IMMEDIATELY reset all form state to prevent showing old data
      resetFormState();
    }
  }, [open]);

  // Add state cleanup when dialog closes
  useEffect(() => {
    if (!open) {
      // Clean up state when dialog closes
      resetFormState();
    }
  }, [open]);

  useEffect(() => {
  if (open && clientId && departmentId) {
    fetchAIMatchedGoals();
  }
}, [open, clientId, departmentId]);

  // Add handlers for delete and duplicate
  const handleDeleteGoal = (goalId: string) => {
    console.log("Deleting goal with ID:", goalId);
    setCustomGoals(prev => prev.filter(goal => goal.id !== goalId));
    setSelectedGoals(prev => prev.filter(id => id !== goalId));
  };

  const handleDeleteAssessmentGoal = async (goalId: string) => {
    console.log("Deleting assessment goal with ID:", goalId);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/assessment-goal/${goalId}`,
        {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${sessionStorage.getItem('access_token')}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete assessment goal");
      }

      // Remove from state only if API call succeeded
      const cleanGoalId = typeof goalId === 'string' && goalId.startsWith('assessment-') ? goalId.replace(/^assessment-/, '') : goalId;
      setAssessmentGoals(prev =>
        prev.filter(goal => String(goal.id) !== String(cleanGoalId))
      );
      console.log("Deleted from assessmentGoals:", goalId);
    } catch (error) {
      console.error("Error deleting assessment goal:", error);
      alert("Failed to delete assessment goal.");
    }
  };

  const handleDeleteMatchedGoal = async (goalId: string) => {
    

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/suggested-goal/${goalId}`,
        {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${sessionStorage.getItem('access_token')}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete suggested goal");
      }

      // Remove from state only if API call succeeded
      const cleanGoalId = typeof goalId === 'string'
      ? goalId.startsWith('ai-')
          ? goalId.replace(/^ai-/, '')
          : goalId.startsWith('matched-')
              ? goalId.replace(/^matched-/, '')
              : goalId
      : goalId;
      
      setAIMatchedGoals(prev => prev.filter(goal => String(goal.id) !== String(cleanGoalId)));
      
      console.log("Deleted from aiMatchedGoals:", goalId);
    } catch (error) {
      console.error("Error deleting suggested goal:", error);
      alert("Failed to delete suggested goal.");
    }
  };

  const handleDeleteNewGoal = async (goalId: string) => {
    console.log("Deleting new goal with ID:", goalId);
    console.log("matchedGoals ids:", matchedGoals.map(g => g.id), "goalId to delete:", goalId);
    console.log(matchedGoals);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/suggested-goal/${goalId}`,
        {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${sessionStorage.getItem('access_token')}`,
          },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete suggested goal");
      }

      // Remove from state only if API call succeeded
      const cleanGoalId = typeof goalId === 'string' && goalId.startsWith('matched-') ? goalId.replace(/^matched-/, '') : goalId;
      console.log("cleanGoalId", cleanGoalId);
      setMatchedGoals(prev => prev.filter(goal => String(goal.id) !== String(goalId)));
      console.log("Deleted from matchedGoals:", goalId);
    } catch (error) {
      console.error("Error deleting suggested goal:", error);
      alert("Failed to delete suggested goal.");
    }
  };

  const { handleDuplicate: handleDuplicateGoal } = useDuplicateItem(
    (duplicatedGoal, originalIndex) => {
      setCustomGoals(prev => {
        const newList = [...prev];
        newList.splice(originalIndex + 1, 0, duplicatedGoal);
        return newList;
      });
      setSelectedGoals(prev => [...prev, duplicatedGoal.id]);
    },
    undefined, // transformFn
    t("goals.duplicate_success", "Goal duplicated successfully"),
    t("goals.duplicate_error", "Failed to duplicate goal")
  );

  // Wrapper function to handle duplicate by goalId
  const handleDuplicateGoalById = (goalId: string) => {
    // Check custom goals first
    let goalIndex = customGoals.findIndex(g => g.id === goalId);
    let goal = customGoals[goalIndex];
    
    // If not found in custom goals, check goalsData
    if (goalIndex === -1) {
      goalIndex = goalsData.goals.findIndex(g => g.id === goalId);
      goal = goalsData.goals[goalIndex];
    }
    
    if (goal && goalIndex !== -1) {
      handleDuplicateGoal(goal, goalIndex);
    }
  };

  // Handle goal selection
  const handleGoalSelection = (goalId: string, checked: boolean) => {
    if (checked) {
      setSelectedGoals(prev => [...prev, goalId]);
    } else {
      setSelectedGoals(prev => prev.filter(id => id !== goalId));
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (selectedGoals.length === 0) {
      alert('Please select at least one goal');
      return;
    }

    setIsSubmitting(true);

    try {
      // Include assessmentGoals in allGoals array
      const allGoals = [
        ...customGoals,
        ...matchedGoals,
        ...suggestedGoals,
        ...goalsData.goals,
        ...aiMatchedGoals
          .filter(goal => goal.goal && typeof goal.goal === 'object')
          .map(goal => ({
            id: `ai-${goal.id}`,
            title: goal.goal.title || "",
            identifiedNeed: goal.goal.identifiedNeed || "",
            strategies: goal.goal.strategies || "",
            domain: goal.goal.domain || [],
            reasoning: goal.goal.reasoning || ""
          })),
        ...assessmentGoals.map(ag => ({
          id: `assessment-${ag.id}`,
          assessment_id: ag.assessment_id,
          title: ag.goal.smart_goal,
          reasoning: ag.goal.reasoning,
          identifiedNeed: ag.goal.original_need,
          domain: ['Assessment Goal'],
          strategies: '',
          goal_id: ag.id
        }))
      ];

      // Filter selected goals and map to required format
      const selectedGoalObjects = selectedGoals
        .map(goalId => allGoals.find(goal => goal.id === goalId))
        .filter(goal => goal !== undefined)
        .map(goal => ({
          smart_goal: goal.smart_goal || goal.title,
          description: goal.reasoning || goal.identifiedNeed || goal.title,
          assessment_id: goal.id.startsWith('assessment-') ? goal.assessment_id : null,
          metadata: {
            goal_id: goal.goal_id || goal.id,
            relevance_score: goal.relevanceScore,
            confidence: goal.confidence,
            assessedNeed: goal.identifiedNeed,
            domain: goal.domain,
            key_matched_concepts: goal.keyMatchedConcepts
          }
        }));

      if (selectedGoalObjects.length === 0) {
        alert('No valid goals selected');
        return;
      }


      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/goal/add-goals/${clientId}/${departmentId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          goals: selectedGoalObjects
        })
      });

      const data = await response.json();

      if (!response.ok) {
        console.log("goals", selectedGoalObjects);
        throw new Error(data.message || 'Failed to add goals');
      }

      if (data.success) {
        console.log('Goals added successfully:', data);
        onGoalsAdded?.(); // Call the refresh function
        onOpenChange(false); // Close the modal
      } else {
        throw new Error(data.message || 'Failed to add goals');
      }

    } catch (error) {
      console.error('Error adding goals:', error);
      alert(`Failed to add goals`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle adding a custom goal from textarea
  const handleAddCustomGoal = () => {
    if (description.trim()) {
      const newGoal = {
        id: `custom-${Date.now()}`,
        title: description.trim(),
        identifiedNeed: "",
        strategies: "",
        domain: [],
        reasoning: ""
      };
      
      // Add to custom goals
      setCustomGoals(prev => [...prev, newGoal]);

      
      // Reset form state after successful submission
      resetFormState();
      
    } 
  };

  const fetchAIMatchedGoals = async () => {
    if (!clientId || !departmentId) return;
    setIsLoadingAIMatchedGoals(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/ai-matched-goals/${clientId}/${departmentId}`,
        {
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          }
        }
      );
      const data = await response.json();
      if (response.ok && data.success) {
        setAIMatchedGoals(data.data.goals || []);
      }
    } catch (error) {
      console.error('Error fetching AI matched goals:', error);
    } finally {
      setIsLoadingAIMatchedGoals(false);
    }
  };

  // Handle cancel
  const handleCancel = () => {
    // Reset form state and close modal
    resetFormState();
    onOpenChange(false);
  };

  // Handle goal generation
  
  
  const handleGenerateGoal = async () => {
    if (!description.trim()) {
      alert('Please enter a goal description first');
      return;
    }

    setIsGenerating(true);
    setApiCallCompleted(false); // Reset states when starting new call
    setApiCallSuccess(false);
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/goal/match`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          assessmentInput: description.trim(),
          frameworkFilter: 'all',
          clientId, 
          departmentId
        })
      });

      const data = await response.json();
      
      // Log the API response
      console.log('Goal matching API response:', data);
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to generate goal');
      }

      if (data.success) {
        // Handle successful response
        console.log('Clinical assessment:', data.data.clinical_assessment);
        console.log('Matched goals:', data.data.matches);
        console.log('Suggested goals:', data.data.suggested);
        
        // Set API success state
        setApiCallSuccess(true);

        if (
          data.data.matches.length === 1 &&
          data.data.matches[0].goal_id === "new"
        ) {
          setClinicalAssessment(data.data.clinical_assessment || null);
          // Set reasoning to clinical assessment for the direct input conversion goal
          const processedMatchedGoals = data.data.matches.map((match: any) => ({
            id: `matched-${match.goal_id}`,
            title: match.goal.smartGoal,
            identifiedNeed: match.goal.assessedNeed,
            strategies: match.goal.strategies || "",
            domain: [
              match.goal.domain,
              ...(match.goal.framework || [])
            ].filter(Boolean),
            reasoning: data.data.clinical_assessment || "", // <--- here
            relevanceScore: match.relevance_score,
            confidence: match.confidence,
            keyMatchedConcepts: match.key_matched_concepts || []
          }));
          setMatchedGoals(processedMatchedGoals);
        } else {
          setClinicalAssessment(null);
          // Process matched goals and map to required format
          const processedMatchedGoals = data.data.matches.map((match: any) => ({
            id: `matched-${match.goal_id}`,
            title: match.goal.smartGoal,
            identifiedNeed: match.goal.assessedNeed,
            strategies: match.goal.strategies || "",
            domain: [
              match.goal.domain,
              ...(match.goal.framework || [])
            ].filter(Boolean),
            reasoning: match.reasoning,
            relevanceScore: match.relevance_score,
            confidence: match.confidence,
            keyMatchedConcepts: match.key_matched_concepts || []
          }));

          // Process suggested goals if any
          const processedSuggestedGoals = (data.data.suggested || []).map((suggestion: any, index: number) => ({
            id: `suggested-${Date.now()}-${index}`,
            title: suggestion.smartGoal,
            identifiedNeed: description.trim(),
            strategies: "",
            domain: ["AI Suggested"],
            reasoning: suggestion.reasoning + " (AI Generated Goal)"
          }));

          // Update state with processed goals
          setMatchedGoals(processedMatchedGoals);
          setSuggestedGoals(processedSuggestedGoals);
          
          // Auto-select all matched and suggested goals
          const allNewGoalIds = [
            ...processedMatchedGoals.map((goal: any) => goal.id),
            ...processedSuggestedGoals.map((goal: any) => goal.id)
          ];
          setSelectedGoals(prev => [...prev, ...allNewGoalIds]);
        }
      } else {
        // API call succeeded but response indicates failure
        setApiCallSuccess(false);
        throw new Error(data.message || 'Goal generation failed');
      }
      
    } catch (error) {
      console.error('Error generating goal:', error);
      // Set API success to false on any error
      setApiCallSuccess(false);
      alert('Failed to generate goal. Please try again.');
    } finally {
      setIsGenerating(false);
      setApiCallCompleted(true); // Mark API call as completed (whether success or failure)
    }
  };

  // Add this interface for typing the API response
  interface AssessmentGoal {
    id: number;
    goal: {
      source: string;
      reasoning: string;
      smart_goal: string;
      original_need: string;
    };
    assessment_response_id: string;
    assessment_id: string;
    department_id: number;
  }

  // Add state for assessment goals
  const [assessmentGoals, setAssessmentGoals] = useState<AssessmentGoal[]>([]);
  const [isLoadingAssessmentGoals, setIsLoadingAssessmentGoals] = useState(false);

  // Add function to fetch assessment goals
  const fetchAssessmentGoals = async () => {
    if (!clientId) return;
    
    setIsLoadingAssessmentGoals(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/goal/assessment-goals/${clientId}/${departmentId}`,
        {
          headers: {
            'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch assessment goals');
      }

      if (data.success) {
        setAssessmentGoals(data.data.goals);
        console.log(data.data.goals);
      }
    } catch (error) {
      console.error('Error fetching assessment goals:', error);
    } finally {
      setIsLoadingAssessmentGoals(false);
    }
  };

  // Add useEffect to fetch goals when component mounts or clientId changes
  useEffect(() => {
    if (open && clientId) {
      fetchAssessmentGoals();
    }
  }, [open, clientId]);

  // Show loading state while form is loading
  if (isFormLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[95vw] max-w-[1000px] max-h-[85vh] sm:max-h-[90vh] flex flex-col">
          <div className="flex items-center justify-center h-64">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground">Loading goal form...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-[1000px] max-h-[85vh] sm:max-h-[90vh] flex flex-col">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
            Add Goal
          </DialogTitle>
        </DialogHeader>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[200px] sm:min-h-[300px]">
          <div className="space-y-4 sm:space-y-6 px-3 sm:px-4 lg:px-6">
            {/* Goal Section */}
            <div className="space-y-4 sm:space-y-6">
              {/* Single card with textarea and button */}
              <div className="bg-muted p-4 rounded-lg min-w-0">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">Observed Need or Goal</h4>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter your goal here..."
                  className="w-full min-h-16 p-3 border border-input rounded-md bg-background text-foreground resize-none"
                />
                <div className="flex justify-end mt-3">
                  <AIButton 
                    onClick={handleGenerateGoal}
                    disabled={!description.trim()}
                    loading={isGenerating}
                    fallbackStyle="normal" // Shows normal button when AI unavailable
                  >
                    Generate Goal
                  </AIButton>
                </div>
              </div>
            </div>

            {/* Generated Goals Section */}
            <div className="space-y-4 sm:space-y-6">
              {/* Check if any goals exist to determine what to show */}
              {(() => {
                const hasAnyGoals = customGoals.length > 0 || 
                                   matchedGoals.length > 0 || 
                                   aiMatchedGoals.length > 0 || 
                                   assessmentGoals.length > 0 || 
                                   suggestedGoals.length > 0 ||
                                   isLoadingAssessmentGoals ||
                                   isLoadingAIMatchedGoals;
                
                // If no goals exist, show empty state
                if (!hasAnyGoals) {
                  return (
                    <div className="text-center py-12">
                      <div className="text-gray-500 text-lg">
                        Generate a goal to get started
                      </div>
                    </div>
                  );
                }
                
                // If goals exist, show them with inline headings
                return (
                  <>
                    {/* Custom goals (user-added) appear first */}
                    {customGoals.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700">Goals Added by User</h4>
                        {customGoals.map((goal) => (
                          <GoalCard
                            key={goal.id}
                            goal={goal}
                            isSelected={selectedGoals.includes(goal.id)}
                            onSelectionChange={handleGoalSelection}
                            onDelete={handleDeleteGoal}
                          />
                        ))}
                      </div>
                    )}
                    
                    {/* AI Matched Goals */}
                    {(matchedGoals.length > 0 || aiMatchedGoals.length > 0) && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700">User Added Goals</h4>
                        {matchedGoals.map((goal) => (
                          <GoalCard
                            key={goal.id}
                            goal={goal}
                            isSelected={selectedGoals.includes(goal.id)}
                            onSelectionChange={handleGoalSelection}
                            onDelete={handleDeleteNewGoal}
                          />
                        ))}
                        
                        {isLoadingAIMatchedGoals ? (
                          <div className="animate-pulse space-y-4">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="h-32 bg-gray-100 rounded-lg"></div>
                            ))}
                          </div>
                        ) : aiMatchedGoals.length > 0 ? (
                          aiMatchedGoals.map((goal) => (
                            <GoalCard
                              key={`ai-${goal.id}`}
                              goal={{ ...goal.goal, id: `ai-${goal.id}` }}
                              isSelected={selectedGoals.includes(`ai-${goal.id}`)}
                              onSelectionChange={handleGoalSelection}
                              onDelete={handleDeleteMatchedGoal}
                              onDuplicate={handleDuplicateGoalById}
                            />
                          ))
                        ) : null}
                      </div>
                    )}

                    {/* Assessment Goals Section */}
                    {isLoadingAssessmentGoals ? (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700">Goals from Assessments</h4>
                        <div className="animate-pulse space-y-4">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="h-32 bg-gray-100 rounded-lg"></div>
                          ))}
                        </div>
                      </div>
                    ) : assessmentGoals.length > 0 ? (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700">Goals from Assessments</h4>
                        {assessmentGoals.map((assessmentGoal) => {
                          return (
                            <GoalCard
                              key={assessmentGoal.id}
                              goal={{
                                id: `assessment-${assessmentGoal.id}`,
                                title: assessmentGoal.goal.smart_goal || `Assessment Goal ${assessmentGoal.id}`,
                                domain: ['Assessment Goal'], // Default domain since it's not in the API response
                                reasoning: assessmentGoal.goal.reasoning || 'Goal from assessment',
                                identifiedNeed: assessmentGoal.goal.original_need || 'Based on assessment',
                                strategies: '' // No strategies in the API response
                              }}
                              isSelected={selectedGoals.includes(`assessment-${assessmentGoal.id}`)}
                              onSelectionChange={handleGoalSelection}
                              onDelete={handleDeleteAssessmentGoal}
                            />
                          );
                        })}
                      </div>
                    ) : null}
                    
                    {/* Suggested Goals */}
                    {suggestedGoals.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700">Suggested Goals</h4>
                        {suggestedGoals.map((goal) => (
                          <GoalCard
                            key={goal.id}
                            goal={goal}
                            isSelected={selectedGoals.includes(goal.id)}
                            onSelectionChange={handleGoalSelection}
                            onDelete={handleDeleteGoal}
                            onDuplicate={handleDuplicateGoalById}
                          />
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
        
        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0 px-3 sm:px-4 lg:px-6 py-4">
          <div className="flex items-center gap-3 w-full justify-end">
            <Button
              variant="ghost"
              onClick={handleCancel}
              disabled={isGenerating}
            >
              {/* Add goals dialog is always draft */}
              {t("common.cancel")}
            </Button>
            <Button
              onClick={handleSubmit}

              disabled={selectedGoals.length === 0 || isSubmitting}
            >
              {isSubmitting && (
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {isSubmitting ? 'Adding Selected Goals...' : 'Add Selected Goals'}

            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}