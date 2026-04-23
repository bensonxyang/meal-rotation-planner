// app/(main)/rotation.tsx

import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import Swipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";

import { useMealPlan } from "@/src/context/MealPlanContext";
import {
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
  onReplaceMeal: (item: RotationListItem) => void;
  onRemoveMeal: (item: RotationListItem) => void;
};

function RotationRow({
  item,
  onOpenMeal,
  onReplaceMeal,
  onRemoveMeal,
}: RotationRowProps) {
  const swipeableRef = useRef<SwipeableMethods | null>(null);
  const isPlanned = item.status === "planned";

  const renderLeftActions = () => {
    return <SwipeAction label="Choose" style={AppStyles.swipeActionInclude} />;
  };

  const renderRightActions = () => {
    return <SwipeAction label="Auto Swap" style={AppStyles.swipeActionExclude} />;
  };

  const handleSwipeOpen = (direction: "left" | "right") => {
    swipeableRef.current?.close();

    if (direction === "left") {
      onReplaceMeal(item);
      return;
    }

    if (direction === "right") {
      onRemoveMeal(item);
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
        onPress={() => onOpenMeal(item.mealId)}
        style={[
          AppStyles.listRow,
          isPlanned
            ? AppStyles.listRowIncluded
            : AppStyles.listRowExcluded,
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
          {item.name}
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
    router.push({
      pathname: "/meal/[mealId]",
      params: { mealId },
    });
  };

  const handleReplaceMeal = (_item: RotationListItem) => {
    Alert.alert(
      "Replace not ready yet",
      "Automatic replacement logic will come later."
    );
  };

  const handleRemoveMeal = (item: RotationListItem) => {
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
          disabled={generating || loading}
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
                onReplaceMeal={handleReplaceMeal}
                onRemoveMeal={handleRemoveMeal}
              />
            )}
          />
        </View>
      )}
    </View>
  );
}