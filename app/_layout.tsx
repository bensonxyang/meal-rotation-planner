import { Slot, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { AuthProvider, useAuth } from "@/src/context/AuthContext";
import { MealPlanProvider, useMealPlan } from "@/src/context/MealPlanContext";
import { AppColors } from "@/styles/AppColors";

function RootNavigator() {
  const router = useRouter();
  const segments = useSegments();

  const { user, loading: authLoading } = useAuth();
  const { status: mealPlanStatus } = useMealPlan();

  const currentGroup = segments[0] ?? "(none)";
  const currentPath = "/" + segments.join("/");

  console.log("[RootNavigator]", {
    authLoading,
    currentGroup,
    currentPath,
    mealPlanStatus,
    segments,
  });

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      if (currentGroup !== "(auth)") {
        router.replace("/login");
      }
      return;
    }

    if (mealPlanStatus === "checking") {
      return;
    }

    if (mealPlanStatus === "noMealPlan") {
      if (currentGroup !== "(setup)") {
        router.replace("/welcome");
      }
      return;
    }

    if (currentGroup !== "(main)") {
      router.replace("/");
    }
  }, [authLoading, user, mealPlanStatus, currentGroup, router]);

  if (authLoading || (!!user && mealPlanStatus === "checking")) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: AppColors.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={AppColors.text} />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <MealPlanProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: AppColors.background }}>
            <StatusBar style="light" />
            <RootNavigator />
          </SafeAreaView>
        </MealPlanProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}