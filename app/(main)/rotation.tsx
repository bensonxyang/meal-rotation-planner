// app/(main)/rotation.tsx

import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import Swipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";

import { useMealPlan } from "@/src/context/MealPlanContext";
import {
  autoSwapMealInActiveRotation,
  generateActiveRotation,
  getActiveRotation,
  RotationListItem,
} from "@/src/services/rotationService";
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

type RotationRowProps = {
  item: RotationListItem;
  onOpenMeal: (mealId: string) => void;
  onChooseMeal: (item: RotationListItem) => void;
  onAutoSwapMeal: (item: RotationListItem) => void;
  isSwapping: boolean;
};

function RotationRow({
  item,
  onOpenMeal,
  onChooseMeal,
  onAutoSwapMeal,
  isSwapping,
}: RotationRowProps) {
  const swipeableRef = useRef<SwipeableMethods | null>(null);
  const isPlanned = item.status === "planned";

  const renderLeftActions = () => {
    return <SwipeAction label="Choose" style={AppStyles.swipeActionInclude} />;
  };

  const renderRightActions = () => {
    return (
      <SwipeAction label="Auto Swap" style={AppStyles.swipeActionExclude} />
    );
  };

  const handleSwipeOpen = (direction: "left" | "right") => {
    swipeableRef.current?.close();

    if (isSwapping) {
      return;
    }

    if (direction === "left") {
      onChooseMeal(item);
      return;
    }

    if (direction === "right") {
      onAutoSwapMeal(item);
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
      enabled={!isSwapping}
    >
      <Pressable
        onPress={() => onOpenMeal(item.mealId)}
        disabled={isSwapping}
        style={[
          AppStyles.listRow,
          isPlanned
            ? AppStyles.listRowIncluded
            : AppStyles.listRowExcluded,
          isSwapping && AppStyles.savingListRow,
        ]}
      >
        <Text
          style={
            isPlanned
              ? AppStyles.body
              : AppStyles.listRowTextExcluded
          }
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {isSwapping ? "Thinking..." : item.name}
        </Text>
      </Pressable>
    </Swipeable>
  );
}

export default function RotationScreen() {
  const { mealPlanId } = useMealPlan();

  const [rotationMeals, setRotationMeals] = useState<RotationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [swappingMealId, setSwappingMealId] = useState<string | null>(null);

  const loadRotation = useCallback(async () => {
    if (!mealPlanId) {
      setRotationMeals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await getActiveRotation(mealPlanId);
      setRotationMeals(result?.meals ?? []);
    } catch (error) {
      console.log("Load active rotation failed:", error);
      setRotationMeals([]);
    } finally {
      setLoading(false);
    }
  }, [mealPlanId]);

  useFocusEffect(
    useCallback(() => {
      loadRotation();
    }, [loadRotation])
  );

  const handleGenerateRotation = async () => {
    if (!mealPlanId) {
      return;
    }

    try {
      setGenerating(true);
      const result = await generateActiveRotation(mealPlanId);
      setRotationMeals(result.meals);
    } catch (error) {
      console.log("Generate rotation failed:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to generate rotation.";

      Alert.alert("Could not generate rotation", message);
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenMeal = (mealId: string) => {
    if (swappingMealId !== null) {
      return;
    }

    router.push({
      pathname: "/meal/[mealId]",
      params: { mealId },
    });
  };

  const handleChooseMeal = async (item: RotationListItem) => {
    if (!mealPlanId) {
      return;
    }

    try {
      setSwappingMealId(item.rotationMealId);

      await autoSwapMealInActiveRotation(mealPlanId, item.rotationMealId);

      const updatedRotation = await getActiveRotation(mealPlanId);
      setRotationMeals(updatedRotation?.meals ?? []);
    } catch (error) {
      console.log("Auto swap failed:", error);

      const message =
        error instanceof Error ? error.message : "Unable to auto swap meal.";

      Alert.alert("Could not auto swap", message);
    } finally {
      setSwappingMealId(null);
    }
  };

  const handleAutoSwapMeal = (item: RotationListItem) => {
    if (swappingMealId !== null) {
      return;
    }

    router.push({
      pathname: "/(main)/add-to-rotation",
      params: {
        rotationMealId: item.rotationMealId,
        currentMealId: item.mealId,
        currentMealName: item.name,
      },
    });
  };

  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.rowBetween}>
        <Text style={AppStyles.title}>Rotation</Text>

        <Pressable
          onPress={handleGenerateRotation}
          style={AppStyles.textAction}
          disabled={generating || loading || swappingMealId !== null}
        >
          <Text style={AppStyles.textActionText}>
            {generating ? "Generating..." : "Generate"}
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <Text style={AppStyles.body}>Loading rotation...</Text>
      ) : rotationMeals.length === 0 ? (
        <Text style={AppStyles.body}>No current rotation.</Text>
      ) : (
        <View style={AppStyles.compactListContainer}>
          <FlatList
            data={rotationMeals}
            keyExtractor={(item) => item.rotationMealId}
            showsVerticalScrollIndicator={true}
            bounces={false}
            contentInsetAdjustmentBehavior="never"
            renderItem={({ item }) => (
              <RotationRow
                item={item}
                onOpenMeal={handleOpenMeal}
                onChooseMeal={handleChooseMeal}
                onAutoSwapMeal={handleAutoSwapMeal}
                isSwapping={swappingMealId === item.rotationMealId}
              />
            )}
          />
        </View>
      )}
    </View>
  );
}