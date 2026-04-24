// app/(main)/rotation.tsx

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import Swipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";

import { useMealPlan } from "@/src/context/MealPlanContext";
import {
  activatePlannedRotation,
  autoSwapMealInRotation,
  completeActiveRotation,
  generatePlannedRotation,
  getAllRotations,
  getRotationDetails,
  RotationDetailsResult,
  RotationListItem,
  RotationSummary,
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
  editable: boolean;
  isSwapping: boolean;
  onOpenMeal: (mealId: string) => void;
  onChooseMeal: (item: RotationListItem) => void;
  onAutoSwapMeal: (item: RotationListItem) => void;
};

function RotationRow({
  item,
  editable,
  isSwapping,
  onOpenMeal,
  onChooseMeal,
  onAutoSwapMeal,
}: RotationRowProps) {
  const swipeableRef = useRef<SwipeableMethods | null>(null);
  const isCooked = item.status === "cooked";

  const renderLeftActions = () => {
    if (!editable) {
      return <View />;
    }

    return <SwipeAction label="Choose" style={AppStyles.swipeActionInclude} />;
  };

  const renderRightActions = () => {
    if (!editable) {
      return <View />;
    }

    return (
      <SwipeAction label="Auto Swap" style={AppStyles.swipeActionExclude} />
    );
  };

  const handleSwipeOpen = (direction: "left" | "right") => {
    swipeableRef.current?.close();

    if (!editable || isSwapping) {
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
      enabled={editable && !isSwapping}
    >
      <Pressable
        onPress={() => onOpenMeal(item.mealId)}
        disabled={isSwapping}
        style={[
          AppStyles.listRow,
          isCooked ? AppStyles.listRowExcluded : AppStyles.listRowIncluded,
          isSwapping && AppStyles.savingListRow,
        ]}
      >
        <Text
          style={isCooked ? AppStyles.listRowTextExcluded : AppStyles.body}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {isSwapping ? "Thinking..." : item.name}
        </Text>
      </Pressable>
    </Swipeable>
  );
}

function formatRotationStatus(status: RotationSummary["status"]): string {
  if (status === "active") return "Active";
  if (status === "planned") return "Planned";
  return "Completed";
}

function getDefaultRotationIndex(rotations: RotationSummary[]): number {
  if (rotations.length === 0) {
    return -1;
  }

  const activeIndex = rotations.findIndex(
    (rotation) => rotation.status === "active"
  );

  if (activeIndex >= 0) {
    return activeIndex;
  }

  for (let i = rotations.length - 1; i >= 0; i -= 1) {
    if (rotations[i].status === "planned") {
      return i;
    }
  }

  return rotations.length - 1;
}

export default function RotationScreen() {
  const { mealPlanId } = useMealPlan();
  const params = useLocalSearchParams<{ rotationId?: string }>();

  const [rotationSummaries, setRotationSummaries] = useState<RotationSummary[]>(
    []
  );
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [selectedRotation, setSelectedRotation] =
    useState<RotationDetailsResult | null>(null);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activating, setActivating] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [swappingMealId, setSwappingMealId] = useState<string | null>(null);

  const selectedSummary =
    selectedIndex >= 0 ? rotationSummaries[selectedIndex] : null;

  const isBusy =
    loading ||
    generating ||
    activating ||
    completing ||
    swappingMealId !== null;

  const canEditCurrentRotation =
    selectedSummary?.status === "active" || selectedSummary?.status === "planned";

  const loadSpecificRotation = useCallback(
    async (summaries: RotationSummary[], rotationId: string) => {
      const index = summaries.findIndex(
        (rotation) => rotation.rotationId === rotationId
      );

      if (index < 0) {
        return false;
      }

      const details = await getRotationDetails(mealPlanId!, rotationId);

      setSelectedIndex(index);
      setSelectedRotation(details);

      return true;
    },
    [mealPlanId]
  );

  const loadDefaultRotation = useCallback(
    async (summaries: RotationSummary[]) => {
      const defaultIndex = getDefaultRotationIndex(summaries);

      if (defaultIndex < 0) {
        setSelectedIndex(-1);
        setSelectedRotation(null);
        return;
      }

      const details = await getRotationDetails(
        mealPlanId!,
        summaries[defaultIndex].rotationId
      );

      setSelectedIndex(defaultIndex);
      setSelectedRotation(details);
    },
    [mealPlanId]
  );

  const loadViewer = useCallback(async () => {
    if (!mealPlanId) {
      setRotationSummaries([]);
      setSelectedIndex(-1);
      setSelectedRotation(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const summaries = await getAllRotations(mealPlanId);
      setRotationSummaries(summaries);

      if (summaries.length === 0) {
        setSelectedIndex(-1);
        setSelectedRotation(null);
        return;
      }

      const requestedRotationId =
        typeof params.rotationId === "string" ? params.rotationId : undefined;

      if (requestedRotationId) {
        const found = await loadSpecificRotation(summaries, requestedRotationId);

        if (found) {
          return;
        }
      }

      await loadDefaultRotation(summaries);
    } catch (error) {
      console.log("Load rotation viewer failed:", error);
      setRotationSummaries([]);
      setSelectedIndex(-1);
      setSelectedRotation(null);
    } finally {
      setLoading(false);
    }
  }, [mealPlanId, params.rotationId, loadSpecificRotation, loadDefaultRotation]);

  useFocusEffect(
    useCallback(() => {
      loadViewer();
    }, [loadViewer])
  );

  const loadSelectedRotation = useCallback(
    async (index: number) => {
      if (!mealPlanId || index < 0 || index >= rotationSummaries.length) {
        return;
      }

      const summary = rotationSummaries[index];
      const details = await getRotationDetails(mealPlanId, summary.rotationId);

      setSelectedIndex(index);
      setSelectedRotation(details);
    },
    [mealPlanId, rotationSummaries]
  );

  const handleGenerateRotation = async () => {
    if (!mealPlanId) {
      return;
    }

    try {
      setGenerating(true);

      const createdRotation = await generatePlannedRotation(mealPlanId);
      const summaries = await getAllRotations(mealPlanId);

      setRotationSummaries(summaries);

      const newIndex = summaries.findIndex(
        (rotation) => rotation.rotationId === createdRotation.rotationId
      );

      setSelectedIndex(newIndex);
      setSelectedRotation(createdRotation);
    } catch (error) {
      console.log("Generate planned rotation failed:", error);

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
    if (isBusy) {
      return;
    }

    router.push({
      pathname: "/meal/[mealId]",
      params: { mealId },
    });
  };

  const handleChooseMeal = (item: RotationListItem) => {
    if (!mealPlanId || !selectedRotation || !canEditCurrentRotation || isBusy) {
      return;
    }

    router.push({
      pathname: "/(main)/add-to-rotation",
      params: {
        rotationId: selectedRotation.rotationId,
        rotationMealId: item.rotationMealId,
        currentMealId: item.mealId,
        currentMealName: item.name,
      },
    });
  };

  const handleAutoSwapMeal = async (item: RotationListItem) => {
    if (!mealPlanId || !selectedRotation || !canEditCurrentRotation) {
      return;
    }

    try {
      setSwappingMealId(item.rotationMealId);

      await autoSwapMealInRotation(
        mealPlanId,
        selectedRotation.rotationId,
        item.rotationMealId
      );

      const updatedDetails = await getRotationDetails(
        mealPlanId,
        selectedRotation.rotationId
      );

      setSelectedRotation(updatedDetails);
    } catch (error) {
      console.log("Auto swap failed:", error);

      const message =
        error instanceof Error ? error.message : "Unable to auto swap meal.";

      Alert.alert("Could not auto swap", message);
    } finally {
      setSwappingMealId(null);
    }
  };

  const handleActivateRotation = async () => {
    if (!mealPlanId || !selectedSummary || selectedSummary.status !== "planned") {
      return;
    }

    try {
      setActivating(true);

      await activatePlannedRotation(mealPlanId, selectedSummary.rotationId);

      const summaries = await getAllRotations(mealPlanId);
      setRotationSummaries(summaries);

      const newIndex = summaries.findIndex(
        (rotation) => rotation.rotationId === selectedSummary.rotationId
      );

      const updatedDetails = await getRotationDetails(
        mealPlanId,
        selectedSummary.rotationId
      );

      setSelectedIndex(newIndex);
      setSelectedRotation(updatedDetails);
    } catch (error) {
      console.log("Activate rotation failed:", error);

      const message =
        error instanceof Error ? error.message : "Unable to activate rotation.";

      Alert.alert("Could not activate rotation", message);
    } finally {
      setActivating(false);
    }
  };

  const handleCompleteRotation = async () => {
    if (!mealPlanId || !selectedSummary || selectedSummary.status !== "active") {
      return;
    }

    try {
      setCompleting(true);

      await completeActiveRotation(mealPlanId);

      const summaries = await getAllRotations(mealPlanId);
      setRotationSummaries(summaries);

      const newIndex = summaries.findIndex(
        (rotation) => rotation.rotationId === selectedSummary.rotationId
      );

      const updatedDetails = await getRotationDetails(
        mealPlanId,
        selectedSummary.rotationId
      );

      setSelectedIndex(newIndex);
      setSelectedRotation(updatedDetails);
    } catch (error) {
      console.log("Complete rotation failed:", error);

      const message =
        error instanceof Error ? error.message : "Unable to complete rotation.";

      Alert.alert("Could not complete rotation", message);
    } finally {
      setCompleting(false);
    }
  };

  const handlePrevious = async () => {
    if (isBusy || selectedIndex <= 0) {
      return;
    }

    try {
      setLoading(true);
      await loadSelectedRotation(selectedIndex - 1);
    } catch (error) {
      console.log("Load previous rotation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (isBusy || selectedIndex < 0 || selectedIndex >= rotationSummaries.length - 1) {
      return;
    }

    try {
      setLoading(true);
      await loadSelectedRotation(selectedIndex + 1);
    } catch (error) {
      console.log("Load next rotation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const rotationTitle = useMemo(() => {
    if (!selectedSummary) {
      return "Rotation";
    }

    return `Rotation #${selectedSummary.sequenceNumber}: ${formatRotationStatus(
      selectedSummary.status
    )}`;
  }, [selectedSummary]);

  const previousDisabled = selectedIndex <= 0 || loading;
  const nextDisabled =
    selectedIndex < 0 ||
    selectedIndex >= rotationSummaries.length - 1 ||
    loading;

  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.rowBetween}>
        <Text style={AppStyles.title}>{rotationTitle}</Text>

        <Pressable
          onPress={handleGenerateRotation}
          style={AppStyles.textAction}
          disabled={isBusy}
        >
          <Text style={AppStyles.textActionText}>
            {generating ? "Generating..." : "Generate"}
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <Text style={AppStyles.body}>Loading rotation...</Text>
      ) : !selectedRotation ? (
        <View style={AppStyles.card}>
          <Text style={AppStyles.heading}>No rotations yet</Text>
          <Text style={AppStyles.body}>
            Generate a rotation to create your first planned rotation.
          </Text>
        </View>
      ) : (
        <>
          <View style={AppStyles.rowBetween}>
            {selectedSummary?.status === "planned" ? (
              <Pressable
                onPress={handleActivateRotation}
                style={AppStyles.textAction}
                disabled={isBusy}
              >
                <Text style={AppStyles.textActionText}>
                  {activating ? "Activating..." : "Activate"}
                </Text>
              </Pressable>
            ) : (
              <View />
            )}

            {selectedSummary?.status === "active" ? (
              <Pressable
                onPress={handleCompleteRotation}
                style={AppStyles.textAction}
                disabled={isBusy}
              >
                <Text style={AppStyles.textActionText}>
                  {completing ? "Completing..." : "Complete"}
                </Text>
              </Pressable>
            ) : (
              <View />
            )}
          </View>

          <View style={AppStyles.compactListContainer}>
            <FlatList
              data={selectedRotation.meals}
              keyExtractor={(item) => item.rotationMealId}
              showsVerticalScrollIndicator={true}
              bounces={false}
              contentInsetAdjustmentBehavior="never"
              renderItem={({ item }) => (
                <RotationRow
                  item={item}
                  editable={!!canEditCurrentRotation}
                  isSwapping={swappingMealId === item.rotationMealId}
                  onOpenMeal={handleOpenMeal}
                  onChooseMeal={handleChooseMeal}
                  onAutoSwapMeal={handleAutoSwapMeal}
                />
              )}
            />
          </View>

          <View style={AppStyles.rowBetween}>
            <Pressable
              onPress={handlePrevious}
              style={AppStyles.textAction}
              disabled={previousDisabled}
            >
              <Text
                style={[
                  AppStyles.textActionText,
                  previousDisabled && AppStyles.listRowTextExcluded,
                ]}
              >
                Previous
              </Text>
            </Pressable>

            <Pressable
              onPress={handleNext}
              style={AppStyles.textAction}
              disabled={nextDisabled}
            >
              <Text
                style={[
                  AppStyles.textActionText,
                  nextDisabled && AppStyles.listRowTextExcluded,
                ]}
              >
                Next
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}