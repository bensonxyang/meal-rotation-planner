import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

import { useMealPlan } from "@/src/context/MealPlanContext";
import { getMealById, updateMeal } from "@/src/services/mealService";
import { AppStyles } from "@/styles/AppStyles";

export default function EditMealScreen() {
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { mealPlanId } = useMealPlan();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [protein, setProtein] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [include, setInclude] = useState(true);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const loadMeal = async () => {
      if (!mealPlanId || !mealId) {
        setLoading(false);
        return;
      }

      try {
        const meal = await getMealById(mealPlanId, mealId);

        if (!meal) {
          setLoading(false);
          return;
        }

        setName(meal.name || "");
        setProtein(meal.protein || "");
        setCuisine(meal.cuisine || "");
        setInclude(meal.include);
        setNotes(meal.notes || "");
      } catch (error) {
        console.log("Load meal for edit failed:", error);
      } finally {
        setLoading(false);
      }
    };

    loadMeal();
  }, [mealPlanId, mealId]);

  const handleSave = async () => {
    if (!mealPlanId || !mealId || submitting) {
      return;
    }

    try {
      setSubmitting(true);

      await updateMeal(mealPlanId, mealId, {
        name: name.trim(),
        protein: protein.trim(),
        cuisine: cuisine.trim(),
        include,
        notes: notes.trim(),
      });

      router.back();
    } catch (error) {
      console.log("Update meal failed:", error);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={AppStyles.screen}>
        <Text style={AppStyles.body}>Loading...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Edit Dish" }} />

      <ScrollView style={AppStyles.screen}>
        <View style={AppStyles.card}>
          <Text style={AppStyles.heading}>Name</Text>
          <TextInput
            style={AppStyles.input}
            value={name}
            onChangeText={setName}
            editable={!submitting}
          />

          <Text style={AppStyles.heading}>Protein</Text>
          <TextInput
            style={AppStyles.input}
            value={protein}
            onChangeText={setProtein}
            editable={!submitting}
          />

          <Text style={AppStyles.heading}>Cuisine</Text>
          <TextInput
            style={AppStyles.input}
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
            <Switch
              value={include}
              onValueChange={setInclude}
              disabled={submitting}
            />
          </View>

          <Text style={AppStyles.heading}>Notes</Text>
          <TextInput
            style={AppStyles.input}
            value={notes}
            onChangeText={setNotes}
            editable={!submitting}
            multiline
          />

          <View style={AppStyles.formActionRow}>
            <Pressable
              style={AppStyles.secondaryButton}
              onPress={() => router.back()}
              disabled={submitting}
            >
              <Text style={AppStyles.buttonText}>Cancel</Text>
            </Pressable>

            <Pressable
              style={AppStyles.primaryButton}
              onPress={handleSave}
              disabled={submitting}
            >
              <Text style={AppStyles.buttonText}>
                {submitting ? "Saving..." : "Save"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </>
  );
}