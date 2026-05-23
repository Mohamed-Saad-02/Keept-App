import React from "react";
import { View, Text, Dimensions, DimensionValue } from "react-native";
import { Card } from "../ui/Card";

export interface MiniChartProps {
  data: number[];
  labels: string[];
  height?: number;
  color?: string;
  title?: string;
}

export const MiniChart: React.FC<MiniChartProps> = ({
  data,
  labels,
  height = 140,
  color = "#10B981", // Emerald default
  title,
}) => {
  const maxVal = Math.max(...data, 1);

  return (
    <Card variant="default" className="p-4 mb-4">
      {title && (
        <Text className="text-text-secondary text-xs font-semibold uppercase tracking-wider mb-4">
          {title}
        </Text>
      )}

      {/* Chart Bars Section */}
      <View
        style={{ height: height }}
        className="flex-row items-end justify-between px-1"
      >
        {data.map((val, index) => {
          // Calculate percentage height
          const barHeightPercent = (val / maxVal) * 100;
          // Avoid 0px height rendering, default to 4px min height
          const displayHeight: DimensionValue = `${Math.max(barHeightPercent, 4)}%`;

          return (
            <View
              key={index}
              className="items-center flex-1 mx-1.5"
            >
              {/* Tooltip value on top (only shown for non-zero values) */}
              {val > 0 && (
                <Text className="text-[10px] text-text-secondary font-bold mb-1">
                  {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : Math.round(val)}
                </Text>
              )}

              {/* Individual Bar */}
              <View
                style={{
                  height: displayHeight,
                  backgroundColor: val > 0 ? color : "#27272A", // Zinc 800 for empty slots
                }}
                className={`w-full rounded-t-sm`}
              />

              {/* X Axis Label */}
              <Text className="text-[10px] text-text-muted mt-2 font-medium">
                {labels[index]}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
};

export default MiniChart;
