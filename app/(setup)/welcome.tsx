import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";

import { useAuth } from "@/src/context/AuthContext";
import { useMealPlan } from "@/src/context/MealPlanContext";
import { createMealPlanForUser } from "@/src/services/mealPlanService";
import { AppStyles } from "@/styles/AppStyles";

export default function SetupWelcomeScreen() {
  const { user } = useAuth();
  const { refreshMealPlanState } = useMealPlan();

  const [submitting, setSubmitting] = useState(false);

  const handleCreateMealPlan = async () => {
    if (!user || submitting) {
      return;
    }

    try {
      setSubmitting(true);
      await createMealPlanForUser(user.uid, "My Meal Plan", 4);
      await refreshMealPlanState();
      router.replace("/");
    } catch (error) {
      console.log("Create meal plan failed:", error);
      Alert.alert("Error", "Unable to create meal plan.");
      setSubmitting(false);
    }
  };

  const handleJoinMealPlan = () => {
    if (submitting) {
      return;
    }

    router.push("/(setup)/join");
  };

  return (
    <View style={AppStyles.loginContainer}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Welcome</Text>
        <Text style={AppStyles.body}>
          Choose whether to create a new meal plan or join an existing one.
        </Text>

        <Pressable
          style={AppStyles.primaryButton}
          onPress={handleCreateMealPlan}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>
            {submitting ? "Creating Meal Plan..." : "Create New Meal Plan"}
          </Text>
        </Pressable>

        <Pressable
          style={AppStyles.secondaryButton}
          onPress={handleJoinMealPlan}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>Join Existing Meal Plan</Text>
        </Pressable>
      </View>
    </View>
  );
}