import React from "react";
import { View, Text } from "react-native";
import { TrendingUp, TrendingDown, ShieldAlert, Award } from "lucide-react-native";
import { BudgetSummary } from "../types";
import { Card } from "../../../components/ui/Card";
import { formatCurrency } from "../../../utils/formatters";
import { useSettingsStore } from "../../../store/settingsStore";
import { useTranslation } from "../../../lib/i18n";

export interface BudgetOverviewProps {
  summary: BudgetSummary;
}

export const BudgetOverview: React.FC<BudgetOverviewProps> = ({ summary }) => {
  const { totalBudgetLimit, totalSpent, totalRemaining, healthScore } = summary;
  const currency = useSettingsStore((state) => state.preferences.currency);
  const { t } = useTranslation();

  const getHealthMeta = (score: number) => {
    if (score >= 90) {
      return {
        label: t("budgets.healthStatuses.excellent"),
        desc: t("budgets.healthStatuses.excellentDesc"),
        color: "text-emerald-500",
        border: "border-emerald-500/25",
        bg: "bg-emerald-500/10",
        icon: Award,
      };
    }
    if (score >= 75) {
      return {
        label: t("budgets.healthStatuses.healthy"),
        desc: t("budgets.healthStatuses.healthyDesc"),
        color: "text-blue-500",
        border: "border-blue-500/25",
        bg: "bg-blue-500/10",
        icon: Award,
      };
    }
    if (score >= 50) {
      return {
        label: t("budgets.healthStatuses.caution"),
        desc: t("budgets.healthStatuses.cautionDesc"),
        color: "text-amber-500",
        border: "border-amber-500/25",
        bg: "bg-amber-500/10",
        icon: ShieldAlert,
      };
    }
    return {
      label: t("budgets.healthStatuses.critical"),
      desc: t("budgets.healthStatuses.criticalDesc"),
      color: "text-rose-500",
      border: "border-rose-500/25",
      bg: "bg-rose-500/10",
      icon: ShieldAlert,
    };
  };

  const healthMeta = getHealthMeta(healthScore);
  const MetaIcon = healthMeta.icon;
  const isNetOver = totalSpent > totalBudgetLimit;

  return (
    <View className="mb-6">
      {/* 2x2 Layout: Left shows core metrics, Right shows Health Score */}
      <View className="flex-row gap-4 mb-4">
        {/* Main Budget Cashflow Stats */}
        <Card variant="default" className="flex-[1.2] p-5 justify-between">
          <View className="mb-4">
            <Text className="text-text-secondary text-[10px] font-bold uppercase tracking-wider mb-1">
              {t("modals.budget.editTitle")}
            </Text>
            <Text className="text-text-primary text-2xl font-black">
              {formatCurrency(totalBudgetLimit, currency)}
            </Text>
          </View>

          <View className="flex-row border-t border-border pt-3.5 gap-4">
            <View className="flex-1">
              <View className="flex-row items-center mb-0.5">
                <TrendingDown size={12} color="#F43F5E" />
                <Text className="text-text-secondary text-[9px] font-bold uppercase tracking-wider ml-1">
                  {t("common.spent")}
                </Text>
              </View>
              <Text numberOfLines={1} className="text-text-primary text-sm font-extrabold">
                {formatCurrency(totalSpent, currency)}
              </Text>
            </View>

            <View className="flex-1">
              <View className="flex-row items-center mb-0.5">
                <TrendingUp size={12} color={isNetOver ? "#F43F5E" : "#10B981"} />
                <Text className="text-text-secondary text-[9px] font-bold uppercase tracking-wider ml-1">
                  {isNetOver ? t("common.expenses") : t("common.remaining")}
                </Text>
              </View>
              <Text
                numberOfLines={1}
                className={`text-sm font-extrabold ${isNetOver ? "text-rose-500" : "text-emerald-500"}`}
              >
                {formatCurrency(Math.abs(totalRemaining), currency)}
              </Text>
            </View>
          </View>
        </Card>

        {/* Health Score Gauge Display */}
        <Card variant="elevated" className="flex-1 p-5 items-center justify-center relative overflow-hidden bg-elevated border-border-light">
          <View className="absolute -top-10 -right-10 w-20 h-20 rounded-full bg-primary/5 blur-xl" />
          
          <Text className="text-text-secondary text-[9px] font-bold uppercase tracking-wider mb-2">
            {t("budgets.budgetHealth")}
          </Text>

          {/* Circular representation containing score */}
          <View className={`w-20 h-20 rounded-full border-4 ${healthMeta.border} items-center justify-center mb-2`}>
            <Text className={`text-2xl font-black ${healthMeta.color}`}>
              {healthScore}%
            </Text>
          </View>

          <View className={`px-2 py-0.5 rounded-sm ${healthMeta.bg}`}>
            <Text className={`text-[9px] font-bold uppercase tracking-wider ${healthMeta.color}`}>
              {healthMeta.label}
            </Text>
          </View>
        </Card>
      </View>

      {/* Health Description Banner */}
      <Card variant="outline" className={`p-4 flex-row items-center border border-border-light ${healthMeta.bg}`}>
        <View className="mr-3">
          <MetaIcon size={20} color={healthScore >= 75 ? "#10B981" : healthScore >= 50 ? "#F59E0B" : "#F43F5E"} />
        </View>
        <Text className="text-text-secondary text-[11px] font-semibold flex-1 leading-4">
          {healthMeta.desc}
        </Text>
      </Card>
    </View>
  );
};

export default BudgetOverview;
