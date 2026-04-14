import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, Switch, Text, TextInput, View } from "react-native";

import { useMealPlan } from "@/src/context/MealPlanContext";
import { createMeal } from "@/src/services/mealService";
import { Meal } from "@/src/models/models";
import { AppStyles } from "@/styles/AppStyles";

export default function AddDishScreen() {
  const { mealPlanId } = useMealPlan();

  const [name, setName] = useState("");
  const [protein, setProtein] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [include, setInclude] = useState(true);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    if (!mealPlanId || submitting) {
      return;
    }

    const trimmedName = name.trim();
    const trimmedProtein = protein.trim();
    const trimmedCuisine = cuisine.trim();
    const trimmedNotes = notes.trim();

    if (!trimmedName) {
      Alert.alert("Missing name", "Please enter a dish name.");
      return;
    }

    try {
      setSubmitting(true);

      const meal: Meal = {
        name: trimmedName,
        protein: trimmedProtein,
        cuisine: trimmedCuisine,
        include,
        notes: trimmedNotes,
        favoriteScore: 0,
      };

      await createMeal(mealPlanId, meal);

      router.replace("/catalog");
    } catch (error) {
      console.log("Create meal failed:", error);
      Alert.alert("Error", "Unable to save dish.");
      setSubmitting(false);
    }
  };

  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Add Dish</Text>

        <TextInput
          style={AppStyles.input}
          placeholder="Dish name"
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={name}
          onChangeText={setName}
          editable={!submitting}
        />

        <TextInput
          style={AppStyles.input}
          placeholder="Protein"
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={protein}
          onChangeText={setProtein}
          editable={!submitting}
        />

        <TextInput
          style={AppStyles.input}
          placeholder="Cuisine"
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={cuisine}
          onChangeText={setCuisine}
          editable={!submitting}
        />

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={AppStyles.body}>Include in Rotation</Text>
          <Switch value={include} onValueChange={setInclude} disabled={submitting} />
        </View>

        <TextInput
          style={AppStyles.input}
          placeholder="Notes"
          placeholderTextColor="rgba(255,255,255,0.6)"
          value={notes}
          onChangeText={setNotes}
          editable={!submitting}
          multiline
        />

        <Pressable
          style={AppStyles.primaryButton}
          onPress={handleSave}
          disabled={submitting}
        >
          <Text style={AppStyles.buttonText}>
            {submitting ? "Saving..." : "Save Dish"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}