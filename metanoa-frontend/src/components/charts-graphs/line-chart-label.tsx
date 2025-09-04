"use client"

import { useState, useEffect } from "react"
import { GoalProgressChart, ChartDataPoint, GoalProgressChartConfig } from "@/components/charts-graphs/goal-progress-chart"
import { formatDate } from "@/lib/utils";
import { useTranslation } from "react-i18next";

interface ChartLineProps {
  clientId: number;
  departmentId: number;
  refreshTrigger?: number;  // Add this prop
}

interface GoalScore {
  month: string;
  score: number;
}

interface GoalData {
  goal_id: number;
  goal_title: string;
  line_type: string; // 'solid' or 'dashed'
  scores: GoalScore[];
}

interface ApiResponse {
  success: boolean;
  data: {
    client_id: number;
    department_id: number;
    goals_count: number;
    goals: GoalData[];
    baseline_t_score: number;
    target_t_score: number;
  };
}

function generateDefaultMonths() {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  // Generate 6 months (current, prev 3, next 2)
  const months = [];
  for (let i = -3; i <= 2; i++) {
    let monthIndex = currentMonth + i;
    let year = currentYear;
    
    // Handle year rollover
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

export function ChartLineLabel({ clientId, departmentId, refreshTrigger = 0 }: ChartLineProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [baselineScore, setBaselineScore] = useState<number>(30);
  const [targetScore, setTargetScore] = useState<number>(70);
  const { t } = useTranslation();

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/goal/goal-scores/${clientId}/${departmentId}`,
          {
            headers: {
              'Authorization': `Bearer ${sessionStorage.getItem('access_token')}`
            }
          }
        );

        const data: ApiResponse = await response.json();

        if (data.success) {
          setBaselineScore(data.data.baseline_t_score);
          setTargetScore(data.data.target_t_score);
          
          const combinedGoal = data.data.goals[0]; // There's only one goal now
          let months: string[];
          
          // Show 6 months if there are 0-1 scores
          if (combinedGoal.scores.length <= 1) {
            months = generateDefaultMonths();
          } else {
            // Use existing months from scores when there are 2 or more
            months = combinedGoal.scores.map(score => score.month);
          }

          // Transform data for chart
          const chartData: ChartDataPoint[] = months.map(month => {
            // Find matching score from API response if it exists
            const score = combinedGoal.scores.find(s => s.month === month);
            return {
              month,
              combined: score?.score ?? null,
              baseline: data.data.baseline_t_score,
              target: data.data.target_t_score
            };
          });

          // Sort chronologically
          setChartData(chartData.sort((a, b) => 
            new Date(a.month).getTime() - new Date(b.month).getTime()
          ));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    if (clientId && departmentId) {
      fetchData();
    }
  }, [clientId, departmentId, refreshTrigger]); // Add refreshTrigger to dependencies

  return (
    <GoalProgressChart
      data={chartData}
      baseline={baselineScore}
      target={targetScore}
      loading={loading}
      error={error}
      title={t("goals.chart.goal_progress")}
      description="Goal progress over time"
      showCard={true}
    />
  );
}