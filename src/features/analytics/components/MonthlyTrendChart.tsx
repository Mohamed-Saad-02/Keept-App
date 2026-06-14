import React from "react";
import { View, Text, Dimensions } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import { MonthlyAnalytics } from "../types";
import { Card } from "../../../components/ui/Card";

export interface MonthlyTrendChartProps {
  trendData: MonthlyAnalytics[];
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({ trendData }) => {
  const screenWidth = Dimensions.get("window").width;
  
  // Format data for react-native-gifted-charts side-by-side grouped bars
  const chartData: any[] = [];
  
  trendData.forEach((item, index) => {
    // Label should only appear on the first bar of the group to center it
    chartData.push({
      value: item.income,
      label: item.month.split(" ")[0], // Just display "Jan", "Feb" etc
      frontColor: "#10B981", // Emerald 500 (Income)
      spacing: 4,
      labelTextStyle: { color: "#71717A", fontSize: 10, width: 60, textAlign: "center" },
    });
    
    chartData.push({
      value: item.expense,
      frontColor: "#F43F5E", // Rose 500 (Expenses)
      spacing: 16, // spacing between groups
    });
  });

  const hasData = trendData.some(item => item.income > 0 || item.expense > 0);

  return (
    <Card variant="default" className="p-4 mb-4">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider">
          Monthly Flow
        </Text>
        
        {/* Legend */}
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full bg-primary mr-1.5" />
            <Text className="text-text-secondary text-[10px] font-medium">Income</Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full bg-danger mr-1.5" />
            <Text className="text-text-secondary text-[10px] font-medium">Expenses</Text>
          </View>
        </View>
      </View>

      {!hasData ? (
        <View className="h-[160px] items-center justify-center">
          <Text className="text-text-muted text-xs">No historical cashflow records found</Text>
        </View>
      ) : (
        <View className="items-center mr-6">
          <BarChart
            data={chartData}
            barWidth={8}
            initialSpacing={10}
            spacing={12}
            height={130}
            noOfSections={4}
            hideRules={false}
            rulesColor="#27272A" // zinc-800 gridlines
            rulesType="solid"
            xAxisThickness={1}
            xAxisColor="#27272A"
            yAxisThickness={0}
            yAxisTextStyle={{ color: "#71717A", fontSize: 9 }}
            yAxisLabelContainerStyle={{ width: 35 }}
            maxValue={undefined} // Auto-scale
            isAnimated
            animationDuration={800}
          />
        </View>
      )}
    </Card>
  );
};

export default MonthlyTrendChart;
