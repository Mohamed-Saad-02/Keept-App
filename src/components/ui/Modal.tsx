/* eslint-disable react-hooks/immutability */
"use no memo";

import { X } from "lucide-react-native";
import React, { useEffect } from "react";
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Modal as RNModal,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxHeight?: number;
}

const SCREEN_HEIGHT = Dimensions.get("window").height;

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  maxHeight = SCREEN_HEIGHT * 0.85, // كبرتها سيكا عشان الفورم تاخد راحتها
}) => {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(0.5, { duration: 250 });
      translateY.value = withSpring(0, {
        damping: 20,
        stiffness: 150,
      });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 });
    }
  }, [visible]);

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const handleClose = () => {
    backdropOpacity.value = withTiming(0, { duration: 150 });
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: 200 });
    setTimeout(onClose, 200);
  };

  // تأمين مساحة سفلية محترمة
  const bottomPadding = Math.max(insets.bottom, 24);

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      // الخاصية دي هي اللي بتمنع الـ Modal إنه يتاكل من تحت في الأندرويد
      statusBarTranslucent
    >
      {/* دمج الكيبورد عشان يرفع الشاشة لفوق وقت الكتابة */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <View className="flex-1 justify-end">
          {/* Backdrop overlay */}
          <TouchableWithoutFeedback onPress={handleClose}>
            <Animated.View
              style={[animatedBackdropStyle]}
              className="absolute top-0 left-0 right-0 bottom-0 bg-background"
            />
          </TouchableWithoutFeedback>

          {/* Bottom sheet content */}
          <Animated.View
            style={[
              animatedSheetStyle,
              {
                maxHeight,
                paddingBottom: bottomPadding,
              },
            ]}
            className="bg-surface rounded-t-lg border-t border-border pt-5 px-5 shadow-premium w-full"
          >
            {/* Header section of sheet */}
            <View className="flex-row items-center justify-between mb-4">
              {title ? (
                <Text className="text-text-primary text-lg font-bold flex-1">
                  {title}
                </Text>
              ) : (
                <View className="flex-1" />
              )}

              <Pressable
                onPress={handleClose}
                accessibilityLabel="Close sheet"
                accessibilityRole="button"
                className="p-1 rounded-sm active:bg-elevated ml-2"
              >
                <X size={20} color="#A1A1AA" />
              </Pressable>
            </View>

            {/* ضفت flex-shrink هنا عشان المحتوى لو كبر يصغر بدون ما يبوظ الـ Padding */}
            <View className="flex-shrink">{children}</View>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </RNModal>
  );
};
export default Modal;
