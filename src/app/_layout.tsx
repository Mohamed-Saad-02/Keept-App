import React from "react";
import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../lib/queryClient";
import "../../global.css";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "#09090B" }, // Sync root style to zinc-950
            }}
          >
            {/* Tab navigation containing main panels */}
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            
            {/* Native stack slide-up presentation for adding transactions */}
            <Stack.Screen
              name="add-transaction-modal"
              options={{
                presentation: "modal",
                headerShown: false,
              }}
            />
          </Stack>
        </SafeAreaProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
