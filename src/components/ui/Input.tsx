import React, { useState, forwardRef } from "react";
import { View, TextInput, Text, TextInputProps } from "react-native";

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  inputClassName?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      helperText,
      containerClassName = "",
      inputClassName = "",
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const handleFocus = (e: any) => {
      setIsFocused(true);
      if (onFocus) onFocus(e);
    };

    const handleBlur = (e: any) => {
      setIsFocused(false);
      if (onBlur) onBlur(e);
    };

    return (
      <View className={`w-full mb-4 ${containerClassName}`}>
        {label && (
          <Text className="text-text-secondary text-sm font-medium mb-1.5 px-0.5">
            {label}
          </Text>
        )}
        <View
          className={`flex-row items-center border rounded-md px-3 bg-surface ${
            error
              ? "border-danger"
              : isFocused
              ? "border-primary"
              : "border-border"
          }`}
        >
          <TextInput
            ref={ref}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholderTextColor="#71717A" // text-muted
            style={{ minHeight: 48, paddingVertical: 12 }}
            className={`flex-1 text-text-primary text-base font-normal ${inputClassName}`}
            {...props}
          />
        </View>
        
        {error ? (
          <Text className="text-danger text-xs mt-1.5 px-0.5 font-medium">
            {error}
          </Text>
        ) : helperText ? (
          <Text className="text-text-muted text-xs mt-1.5 px-0.5">
            {helperText}
          </Text>
        ) : null}
      </View>
    );
  }
);

Input.displayName = "Input";
export default Input;
