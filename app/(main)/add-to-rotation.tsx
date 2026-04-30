// app/(main)/add-to-rotation.tsx

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";

import { useMealPlan } from "@/src/context/MealPlanContext";
import {
  getMealsForMealPlan,
  MealWithId,
} from "@/src/services/mealService";
import {
  getRotationDetails,
  replaceMealInRotation,
} from "@/src/services/rotationService";
import { AppStyles } from "@/styles/AppStyles";

export default function AddToRotationScreen() {
  const { mealPlanId } = useMealPlan();

  const {
    rotationId,
    rotationMealId,
    currentMealId,
    currentMealName,
  } = useLocalSearchParams<{
    rotationId: string;
    rotationMealId: string;
    currentMealId: string;
    currentMealName: string;
  }>();

  const [meals, setMeals] = useState<MealWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingMealId, setSavingMealId] = useState<string | null>(null);

  const loadMeals = useCallback(async () => {
    if (!mealPlanId || !rotationId || !rotationMealId || !currentMealId) {
      setMeals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [catalogMeals, rotationDetails] = await Promise.all([
        getMealsForMealPlan(mealPlanId),
        getRotationDetails(mealPlanId, rotationId),
      ]);

      const rotationMealIds = new Set(
        (rotationDetails?.meals ?? []).map((meal) => meal.mealId)
      );

      rotationMealIds.delete(currentMealId);

      const availableMeals = catalogMeals.filter(
        (meal) => !rotationMealIds.has(meal.id)
      );

      setMeals(availableMeals);
    } catch (error) {
      console.log("Load available meals failed:", error);
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }, [mealPlanId, rotationId, rotationMealId, currentMealId]);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
    }, [loadMeals])
  );

  const handleSelectMeal = async (meal: MealWithId) => {
    if (!mealPlanId || !rotationId || !rotationMealId) {
      return;
    }

    try {
      setSavingMealId(meal.id);

      await replaceMealInRotation(
        mealPlanId,
        rotationId,
        rotationMealId,
        meal.id
      );

      router.replace({
        pathname: "/rotation",
        params: { rotationId },
      });
    } catch (error) {
      console.log("Replace meal in rotation failed:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to add meal to rotation.";

      Alert.alert("Could not update rotation", message);
    } finally {
      setSavingMealId(null);
    }
  };

  return (
    <View style={AppStyles.screen}>
      <Text style={AppStyles.title}>Add Meal To Rotation</Text>

      <View style={AppStyles.card}>
        <Text style={AppStyles.heading}>Replacing</Text>
        <Text style={AppStyles.body}>{currentMealName}</Text>
      </View>

      {loading ? (
        <Text style={AppStyles.body}>Loading dishes...</Text>
      ) : meals.length === 0 ? (
        <Text style={AppStyles.body}>No available dishes to add.</Text>
      ) : (
        <View style={AppStyles.listContainer}>
          <FlatList
            data={meals}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={true}
            bounces={false}
            contentInsetAdjustmentBehavior="never"
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleSelectMeal(item)}
                disabled={savingMealId !== null}
                style={({ pressed }) => [
                  AppStyles.listRow,
                  pressed && savingMealId === null && AppStyles.pressedListRow,
                  savingMealId === item.id && AppStyles.savingListRow,
                ]}
              >
                <Text style={AppStyles.body} numberOfLines={1}>
                  {savingMealId === item.id ? "Adding..." : item.name}
                </Text>
              </Pressable>
            )}
          />
        </View>
      )}
    </View>
  );
}