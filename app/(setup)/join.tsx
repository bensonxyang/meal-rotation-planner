import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";

import { useAuth } from "@/src/context/AuthContext";
import { useMealPlan } from "@/src/context/MealPlanContext";
import {
  findMealPlansByUserEmail,
  joinMealPlan,
} from "@/src/services/mealPlanService";
import { AppStyles } from "@/styles/AppStyles";

export default function JoinMealPlanScreen() {
  const { user } = useAuth();
  const { refreshMealPlanState } = useMealPlan();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFindAndJoin = async () => {
    if (!user || submitting) {
      return;
    }

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      Alert.alert("Missing email", "Please enter an email address.");
      return;
    }

    try {
      setSubmitting(true);

      const mealPlans = await findMealPlansByUserEmail(trimmedEmail);

      if (mealPlans.length === 0) {
        Alert.alert("Not found", "No meal plans were found for that email.");
        setSubmitting(false);
        return;
      }

      if (mealPlans.length === 1) {
        await joinMealPlan(user.uid, mealPlans[0].id);
        await refreshMealPlanState();
        router.replace("/");
        return;
      }

      Alert.alert(
        "Multiple Meal Plans Found",
        "We will build the chooser screen next."
      );
      setSubmitting(false);
    } catch (error) {
      console.log("Join meal plan failed:", error);
      Alert.alert("Error", "Unable to find or join a meal plan.");
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    if (submitting) {
      return;
    }

    router.replace("/welcome");
  };

  return (
    <View style={AppStyles.loginContainer}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Join a Meal Plan</Text>
        <Text style={AppStyles.body}>
          Enter the email address of someone already connected to the meal plan.
        </Text>

        <TextInput
          style={AppStyles.input}
          placeholder="Email address"
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          keyboardAppearance="dark"
          editable={!submitting}
        />

        <Pressable
          style={AppStyles.primaryButton}
          onPress={handleFindAndJoin}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>
            {submitting ? "Searching..." : "Find Meal Plan"}
          </Text>
        </Pressable>

        <Pressable
          style={AppStyles.secondaryButton}
          onPress={handleBack}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}