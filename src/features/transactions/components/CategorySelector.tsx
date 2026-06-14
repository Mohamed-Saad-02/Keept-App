import React from "react";
import { View, Text, Pressable } from "react-native";
import * as LucideIcons from "lucide-react-native";
import { Category } from "../../../types";
import { useHaptics } from "../../../hooks/useHaptics";
import { useTranslation } from "../../../lib/i18n";

export interface CategorySelectorProps {
  categories: Category[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedId,
  onSelect,
}) => {
  const { selection } = useHaptics();
  const { t } = useTranslation();

  const handleSelect = (id: string) => {
    selection();
    onSelect(id);
  };

  const getCategoryName = (cat: Category) => {
    const key = `categories.${cat.id}`;
    const trans = t(key);
    return trans === key ? cat.name : trans;
  };

  return (
    <View className="flex-row flex-wrap gap-2">
      {categories.map((cat) => {
        const isSelected = selectedId === cat.id;
        
        // Dynamically resolve Lucide Icon
        const iconName = cat.icon || "credit-card";
        const PascalName = iconName
          .split("-")
          .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
          .join("");
        const IconComponent = (LucideIcons as any)[PascalName] || LucideIcons.HelpCircle;

        return (
          <Pressable
            key={cat.id}
            onPress={() => handleSelect(cat.id)}
            style={{
              borderColor: isSelected ? cat.color : "#27272A",
              backgroundColor: isSelected ? `${cat.color}15` : "#18181B",
              minWidth: "22%",
            }}
            className="flex-1 items-center justify-center p-3 rounded-md border"
          >
            <View
              style={{
                backgroundColor: isSelected ? `${cat.color}20` : "#27272A",
              }}
              className="w-10 h-10 rounded-full items-center justify-center mb-1.5"
            >
              <IconComponent size={20} color={isSelected ? cat.color : "#A1A1AA"} />
            </View>
            <Text
              style={{ color: isSelected ? "#F4F4F5" : "#A1A1AA" }}
              className={`text-[10px] font-semibold text-center`}
              numberOfLines={1}
            >
              {getCategoryName(cat)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default CategorySelector;
