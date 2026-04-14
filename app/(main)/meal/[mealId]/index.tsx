import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";

import { useMealPlan } from "@/src/context/MealPlanContext";
import {
  deleteMeal,
  getMealById,
  MealWithId,
} from "@/src/services/mealService";
import { AppStyles } from "@/styles/AppStyles";

export default function MealDetailScreen() {
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { mealPlanId } = useMealPlan();

  const [meal, setMeal] = useState<MealWithId | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadMeal = async () => {
      if (!mealPlanId || !mealId) {
        setMeal(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const result = await getMealById(mealPlanId, mealId);
        setMeal(result);
      } catch (error) {
        console.log("Load meal detail failed:", error);
        setMeal(null);
      } finally {
        setLoading(false);
      }
    };

    loadMeal();
  }, [mealPlanId, mealId]);

  const handleEditDish = () => {
    if (!meal) {
      return;
    }

    router.push({
      pathname: "/meal/[mealId]/edit",
      params: { mealId: meal.id },
    });
  };

  const handleDeleteDish = () => {
    if (!mealPlanId || !mealId || deleting) {
      return;
    }

    Alert.alert(
      "Delete Dish",
      "Are you sure you want to delete this dish?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setDeleting(true);
              await deleteMeal(mealPlanId, mealId);
              router.replace("/catalog");
            } catch (error) {
              console.log("Delete meal failed:", error);
              Alert.alert("Error", "Unable to delete dish.");
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={AppStyles.screen}>
        <View style={AppStyles.card}>
          <Text style={AppStyles.body}>Loading meal...</Text>
        </View>
      </View>
    );
  }

  if (!meal) {
    return (
      <>
        <Stack.Screen options={{ title: "Dish Details" }} />

        <View style={AppStyles.screen}>
          <View style={AppStyles.card}>
            <Text style={AppStyles.title}>Dish Details</Text>
            <Text style={AppStyles.body}>Meal not found.</Text>
          </View>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: "Dish Details" }} />

      <ScrollView
        style={AppStyles.screen}
        contentContainerStyle={AppStyles.mealDetailContent}
        showsVerticalScrollIndicator={true}
        bounces={false}
      >
        <View style={AppStyles.card}>
          <Text style={AppStyles.title}>{meal.name || "Untitled Dish"}</Text>

          <View style={AppStyles.section}>
            <Text style={AppStyles.heading}>Details</Text>

            <Text style={AppStyles.body}>Protein: {meal.protein || "—"}</Text>

            <Text style={AppStyles.body}>Cuisine: {meal.cuisine || "—"}</Text>

            <Text style={AppStyles.body}>
              Include: {meal.include ? "Yes" : "No"}
            </Text>

            <Text style={AppStyles.body}>
              Favorite Score: {meal.favoriteScore ?? "—"}
            </Text>
          </View>

          <View style={AppStyles.section}>
            <Text style={AppStyles.heading}>Notes</Text>

            <Text style={AppStyles.body}>{meal.notes?.trim() || "—"}</Text>
          </View>
        </View>

        <View style={AppStyles.detailActionBar}>
          {/* Left side */}
          <Pressable onPress={() => router.back()} style={AppStyles.textAction}>
            <Text style={AppStyles.textActionText}>← Back</Text>
          </Pressable>

          {/* Right side group */}
          <View style={AppStyles.actionGroup}>
            <Pressable onPress={handleEditDish} style={AppStyles.textAction}>
              <Text style={AppStyles.textActionText}>Edit</Text>
            </Pressable>

            <Pressable onPress={handleDeleteDish} style={AppStyles.textAction}>
              <Text style={AppStyles.deleteActionText}>
                {deleting ? "Deleting..." : "Delete"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </>
  );
}