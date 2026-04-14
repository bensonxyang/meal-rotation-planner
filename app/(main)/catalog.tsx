import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import Swipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";

import { useMealPlan } from "@/src/context/MealPlanContext";
import {
  getMealsForMealPlan,
  MealWithId,
  updateMealInclude,
} from "@/src/services/mealService";
import { AppStyles } from "@/styles/AppStyles";

function SwipeAction({
  label,
  style,
}: {
  label: string;
  style: object;
}) {
  return (
    <View style={style}>
      <Text style={AppStyles.swipeActionText}>{label}</Text>
    </View>
  );
}

type MealRowProps = {
  item: MealWithId;
  onOpenMeal: (mealId: string) => void;
  onSetInclude: (mealId: string, include: boolean) => Promise<void>;
};

function MealRow({ item, onOpenMeal, onSetInclude }: MealRowProps) {
  const swipeableRef = useRef<SwipeableMethods | null>(null);
  const isIncluded = item.include !== false;

  const renderLeftActions = () => {
    return <SwipeAction label="Yes" style={AppStyles.swipeActionInclude} />;
  };

  const renderRightActions = () => {
    return <SwipeAction label="No" style={AppStyles.swipeActionExclude} />;
  };

  const handleSwipeOpen = async (direction: "left" | "right") => {
    swipeableRef.current?.close();
    if (direction === "right") {
      void onSetInclude(item.id, true);
    }

    if (direction === "left") {
      void onSetInclude(item.id, false);
    }
  };

  return (
    <Swipeable
      ref={swipeableRef}
      friction={1.0}
      leftThreshold={1}
      rightThreshold={1}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      onSwipeableOpen={handleSwipeOpen}
    >
      <Pressable
        onPress={() => onOpenMeal(item.id)}
        style={[
          AppStyles.sheetRow,
          isIncluded
            ? AppStyles.sheetRowIncluded
            : AppStyles.sheetRowExcluded,
        ]}
      >
        <Text
          style={
            isIncluded
              ? AppStyles.sheetRowTextIncluded
              : AppStyles.sheetRowTextExcluded
          }
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {item.name}
        </Text>
      </Pressable>
    </Swipeable>
  );
}

export default function CatalogScreen() {
  const { mealPlanId } = useMealPlan();

  const [meals, setMeals] = useState<MealWithId[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMeals = useCallback(async () => {
    if (!mealPlanId) {
      setMeals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const results = await getMealsForMealPlan(mealPlanId);
      setMeals(results);
    } catch (error) {
      console.log("Load meals failed:", error);
      setMeals([]);
    } finally {
      setLoading(false);
    }
  }, [mealPlanId]);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
    }, [loadMeals])
  );

  const handleAddDish = () => {
    router.push("/add-dish");
  };

  const handleOpenMeal = (mealId: string) => {
    router.push({
      pathname: "/meal/[mealId]",
      params: { mealId },
    });
  };

  const handleSetInclude = async (mealId: string, include: boolean) => {
    if (!mealPlanId) {
      return;
    }

    const previousMeals = meals;

    setMeals((currentMeals) =>
      currentMeals.map((meal) =>
        meal.id === mealId ? { ...meal, include } : meal
      )
    );

    try {
      await updateMealInclude(mealPlanId, mealId, include);
    } catch (error) {
      console.log("Update include failed:", error);
      setMeals(previousMeals);
    }
  };

  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.rowBetween}>
        <Text style={AppStyles.title}>Catalog</Text>

        <Pressable onPress={handleAddDish} style={AppStyles.textAction}>
          <Text style={AppStyles.textActionText}>Add Dish</Text>
        </Pressable>
      </View>

      {loading ? (
        <Text style={AppStyles.body}>Loading dishes...</Text>
      ) : meals.length === 0 ? (
        <Text style={AppStyles.body}>No dishes yet.</Text>
      ) : (
        <View style={AppStyles.sheetContainer}>
          <FlatList
            data={meals}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={true}
            bounces={false}
            contentInsetAdjustmentBehavior="never"
            contentContainerStyle={AppStyles.sheetListContent}
            renderItem={({ item }) => (
              <MealRow
                item={item}
                onOpenMeal={handleOpenMeal}
                onSetInclude={handleSetInclude}
              />
            )}
          />
        </View>
      )}
    </View>
  );
}