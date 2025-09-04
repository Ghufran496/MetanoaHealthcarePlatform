"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/lib/utils";
import { TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Label
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

// Chart data point interface
export interface ChartDataPoint {
  month: string;
  actual?: number | null;    // For individual goal progress
  combined?: number | null;  // For department combined progress
  baseline: number;
  target: number;
}

// Chart configuration interface
export interface GoalProgressChartConfig {
  actual?: {
    label: string;
    color: string;
  };
  combined?: {
    label: string;
    color: string;
  };
  baseline?: {
    label: string;
    color: string;
  };
  target?: {
    label: string;
    color: string;
  };
}

// Component props interface
export interface GoalProgressChartProps {
  data: ChartDataPoint[];
  baseline: number;
  target: number;
  config?: GoalProgressChartConfig;
  height?: number;
  loading?: boolean;
  error?: string | null;
  title?: string;
  description?: string;
  showCard?: boolean;
  className?: string;
}

// Custom tooltip component
const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || payload.length === 0) return null;

  // Define order: target, actual/combined, baseline
  const order: Record<string, number> = {
    target: 0,
    actual: 1,
    combined: 1,
    baseline: 2
  };

  // Sort payload by defined order, fallback to 99 if not found
  const sortedPayload = [...payload].sort(
    (a, b) =>
      (order[a.dataKey as string] ?? 99) - (order[b.dataKey as string] ?? 99)
  );

  // Format the label (month name) using the same localization as the X-axis
  const formatTooltipLabel = (value: string) => {
    try {
      // Use localized date format instead of hardcoded 'MMM yyyy'
      return formatDate(value, { formatStr: 'MMM yyyy' });
    } catch (e) {
      return value;
    }
  };

  return (
    <div className="custom-tooltip bg-white p-2 rounded shadow border">
      <div className="font-semibold mb-1">{formatTooltipLabel(label)}</div>
      {sortedPayload.map((entry, i) => (
        <div key={i} style={{ color: entry.color }}>
          {entry.name}: {entry.value ?? 'N/A'}
        </div>
      ))}
    </div>
  );
};

// Function to get default chart configuration with translations
const getDefaultChartConfig = (t: any): GoalProgressChartConfig => ({
  actual: {
    label: t("goals.labels.actual_gas"),
    color: "var(--chart-1)",
  },
  combined: {
    label: t("goals.labels.combined_score"),
    color: "var(--chart-1)",
  },
  baseline: {
    label: t("goals.labels.baseline_gas"),
    color: "rgb(37 99 235)", // blue-600 color
  },
  target: {
    label: t("goals.labels.target_gas"),
    color: "rgb(34 197 94)", // green-500 color
  },
});

// Unified data transformation function
function transformChartData(data: ChartDataPoint[], useActual: boolean): ChartDataPoint[] {
  return data.map(point => ({
    month: point.month,
    actual: useActual ? point.actual : null,
    combined: !useActual ? point.combined : null,
    baseline: point.baseline,
    target: point.target
  }));
}

// Calculate Y-axis domain and ticks
const calculateYAxisConfig = (data: ChartDataPoint[], baseline: number, target: number, hasActualData: boolean) => {
  // Get all actual/combined values that are not null/undefined
  const actualValues = data
    .map(point => hasActualData ? point.actual : point.combined)
    .filter(val => val !== null && val !== undefined) as number[];

  let yMin: number;
  let yMax: number;
  let ticks: number[];

  if (actualValues.length === 0) {
    // No actual data - baseline at bottom, target at top
    yMin = baseline;
    yMax = target;
    ticks = [baseline, target];
  } else {
    // Has actual data - include all values in domain
    const actualMin = Math.min(...actualValues);
    const actualMax = Math.max(...actualValues);
    
    // Domain includes all data points
    yMin = Math.min(actualMin, baseline, target);
    yMax = Math.max(actualMax, baseline, target);
    
    // Ticks include baseline, target, and ALL actual values (not just unique ones)
    // This ensures every actual data point gets a grid line and Y-axis label
    ticks = [...new Set([baseline, target, ...actualValues])].sort((a, b) => a - b);
  }

  return { domain: [yMin, yMax], ticks };
};

// Main component
export function GoalProgressChart({
  data,
  baseline,
  target,
  config,
  height = 300,
  loading = false,
  error = null,
  title,
  description = "Goal progress over time",
  showCard = true,
  className = ""
}: GoalProgressChartProps) {
  const { t } = useTranslation();

  // Use provided title or default translation
  const chartTitle = title || t("goals.chart.goal_progress");

  // Get default config with translations
  const defaultChartConfig = getDefaultChartConfig(t);

  // Use provided config or default
  const chartConfig = config || defaultChartConfig;

  // Loading state
  if (loading) {
    return showCard ? (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {chartTitle} <TrendingUp className="h-4 w-4" />
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px]">
            <div className="text-muted-foreground">{t("common.loading")}</div>
          </div>
        </CardContent>
      </Card>
    ) : (
      <div className={`flex items-center justify-center h-[${height}px] ${className}`}>
        <div className="text-muted-foreground">{t("common.loading")}</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return showCard ? (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {chartTitle} <TrendingUp className="h-4 w-4" />
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px]">
            <div className="text-red-500">{t("common.error_prefix")} {error}</div>
          </div>
        </CardContent>
      </Card>
    ) : (
      <div className={`flex items-center justify-center h-[${height}px] ${className}`}>
        <div className="text-red-500">{t("common.error_prefix")} {error}</div>
      </div>
    );
  }

  // Determine which data key to use (actual for individual goals, combined for department view)
  const hasActualData = data.some(point => point.actual !== null && point.actual !== undefined);
  const dataKey = hasActualData ? "actual" : "combined";
  const lineConfig = hasActualData ? chartConfig.actual : chartConfig.combined;

  // Calculate Y-axis configuration
  const yAxisConfig = calculateYAxisConfig(data, baseline, target, hasActualData);

  // Chart configuration for ChartContainer
  const chartConfigForContainer = {
    [dataKey]: lineConfig,
    ...(chartConfig.baseline && { baseline: chartConfig.baseline }),
    ...(chartConfig.target && { target: chartConfig.target }),
  };

  // Use the unified data transformation function
  const transformedData = transformChartData(data, hasActualData);

  const chartContent = (
    <ChartContainer
      config={chartConfigForContainer}
      className={`aspect-auto h-[${height}px] w-full`}
    >
      <LineChart
        data={transformedData}
        margin={{
          top: 20,
          right: 50,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid vertical={false} />
        
        {/* Add horizontal reference lines for each tick value */}
        {yAxisConfig.ticks.map((tickValue, index) => (
          <ReferenceLine
            key={`grid-${index}`}
            y={tickValue}
            stroke="#d1d5db"
            strokeWidth={1}
            strokeOpacity={0.8}
          />
        ))}
        <YAxis
          domain={yAxisConfig.domain}
          ticks={yAxisConfig.ticks}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval={0}
          tickFormatter={(value) => value.toString()}
        />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => {
            try {
              // Use localized date format instead of hardcoded 'MMM yyyy'
              return formatDate(value, { formatStr: 'MMM yyyy' });
            } catch (e) {
              return value;
            }
          }}
        />
        <Tooltip content={<CustomChartTooltip />} />

        {/* Main progress line (actual or combined) */}
        <Line
          type="monotone"
          dataKey={dataKey}
          name={lineConfig?.label || (hasActualData ? t("goals.labels.actual_gas") : t("goals.labels.combined_score"))}
          stroke={lineConfig?.color || "var(--chart-1)"}
          strokeWidth={2}
          dot={{
            fill: lineConfig?.color || "var(--chart-1)",
          }}
          activeDot={{
            r: 6,
          }}
          animationDuration={300}
          animationEasing="ease-in-out"
        />

        {/* Baseline reference line */}
        <Line
          type="monotone"
          dataKey="baseline"
          name={chartConfig.baseline?.label || t("goals.labels.baseline_gas")}
          stroke={chartConfig.baseline?.color || "var(--chart-3)"}
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={false}
          animationDuration={300}
          animationEasing="ease-in-out"
        />

        {/* Target reference line */}
        <Line
          type="monotone"
          dataKey="target"
          name={chartConfig.target?.label || t("goals.labels.target_gas")}
          stroke={chartConfig.target?.color || "var(--chart-2)"}
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={false}
          animationDuration={300}
          animationEasing="ease-in-out"
        />

        {/* Reference lines with labels */}
        <ReferenceLine
          y={baseline}
          stroke={chartConfig.baseline?.color || "var(--chart-3)"}
          strokeDasharray="6 4"
        >
          <Label
            value={t("goals.chart.baseline")}
            position="top"
            fill={chartConfig.baseline?.color || "var(--chart-3)"}
            fontSize={12}
            fontWeight={500}
          />
        </ReferenceLine>

        <ReferenceLine
          y={target}
          stroke={chartConfig.target?.color || "var(--chart-2)"}
          strokeDasharray="6 4"
        >
          <Label
            value={t("goals.goalProgress.target")}
            position="top"
            fill={chartConfig.target?.color || "var(--chart-2)"}
            fontSize={12}
            fontWeight={500}
          />
        </ReferenceLine>
      </LineChart>
    </ChartContainer>
  );

  if (!showCard) {
    return <div className={className}>{chartContent}</div>;
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          {title} <TrendingUp className="h-4 w-4" />
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {chartContent}
      </CardContent>
    </Card>
  );
}