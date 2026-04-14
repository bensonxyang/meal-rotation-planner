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
  const { hasMealPlan, loading: mealPlanLoading } = useMealPlan();

  useEffect(() => {
    if (authLoading) {
      return;
    }

    const currentGroup = segments[0];

    type AppRoute = "/login" | "/welcome" | "/";
    let targetRoute: AppRoute | null = null;

    if (!user) {
      if (currentGroup !== "(auth)") {
        targetRoute = "/login";
      }
    } else if (mealPlanLoading) {
      return;
    } else if (!hasMealPlan) {
      if (currentGroup !== "(setup)") {
        targetRoute = "/welcome";
      }
    } else {
      if (currentGroup !== "(main)") {
        targetRoute = "/";
      }
    }

    console.log("RootNavigator", {
      authLoading,
      hasUser: !!user,
      mealPlanLoading,
      hasMealPlan,
      currentGroup,
      targetRoute,
    });

    if (targetRoute) {
      router.replace(targetRoute);
    }
  }, [authLoading, user, mealPlanLoading, hasMealPlan, segments, router]);

  if (authLoading || (user && mealPlanLoading)) {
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