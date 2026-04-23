// src/services/rotationService.ts

import { db } from "@/src/firebase/firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { Meal, Rotation, RotationMeal } from "../models/models";

export type RotationListItem = {
  rotationMealId: string;
  mealId: string;
  order: number;
  status: RotationMeal["status"];
  name: string;
  protein: string;
  cuisine: string;
  include: boolean;
  notes: string;
  favoriteScore: number;
};

export type ActiveRotationResult = {
  rotationId: string;
  rotation: Rotation;
  meals: RotationListItem[];
};

type MealDoc = Meal & { id: string };

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function weightedRandomPick<T>(items: Array<{ item: T; weight: number }>): T {
  const totalWeight = items.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = Math.random() * totalWeight;

  for (const entry of items) {
    roll -= entry.weight;
    if (roll <= 0) {
      return entry.item;
    }
  }

  return items[items.length - 1].item;
}

function buildMealWeight(
  meal: MealDoc,
  usedProteins: Set<string>,
  usedCuisines: Set<string>
): number {
  const favoriteWeight = Math.max(1, meal.favoriteScore + 1);

  const proteinKey = normalize(meal.protein || "");
  const cuisineKey = normalize(meal.cuisine || "");

  const proteinBonus =
    proteinKey && !usedProteins.has(proteinKey) ? 1.35 : 1.0;
  const cuisineBonus =
    cuisineKey && !usedCuisines.has(cuisineKey) ? 1.2 : 1.0;

  return favoriteWeight * proteinBonus * cuisineBonus;
}

function buildRotationMeals(
  eligibleMeals: MealDoc[],
  rotationSize: number
): MealDoc[] {
  const selected: MealDoc[] = [];
  const remaining = [...eligibleMeals];

  const usedProteins = new Set<string>();
  const usedCuisines = new Set<string>();

  while (selected.length < rotationSize && remaining.length > 0) {
    const weightedPool = remaining.map((meal) => ({
      item: meal,
      weight: buildMealWeight(meal, usedProteins, usedCuisines),
    }));

    const chosen = weightedRandomPick(weightedPool);
    selected.push(chosen);

    const chosenProtein = normalize(chosen.protein || "");
    const chosenCuisine = normalize(chosen.cuisine || "");

    if (chosenProtein) usedProteins.add(chosenProtein);
    if (chosenCuisine) usedCuisines.add(chosenCuisine);

    const chosenIndex = remaining.findIndex((meal) => meal.id === chosen.id);
    if (chosenIndex >= 0) {
      remaining.splice(chosenIndex, 1);
    }
  }

  return selected;
}

async function getRotationSize(mealPlanId: string): Promise<number> {
  const mealPlanRef = doc(db, "mealPlans", mealPlanId);
  const mealPlanSnap = await getDoc(mealPlanRef);

  if (!mealPlanSnap.exists()) {
    throw new Error("Meal plan not found.");
  }

  const data = mealPlanSnap.data() as { rotationSize?: number };
  return data.rotationSize ?? 4;
}

async function getEligibleMeals(mealPlanId: string): Promise<MealDoc[]> {
  const mealsRef = collection(db, "mealPlans", mealPlanId, "meals");
  const mealsQuery = query(mealsRef, where("include", "==", true));
  const snapshot = await getDocs(mealsQuery);

  return snapshot.docs.map((mealDoc) => ({
    id: mealDoc.id,
    ...(mealDoc.data() as Meal),
  }));
}

async function getNextSequenceNumber(mealPlanId: string): Promise<number> {
  const rotationsRef = collection(db, "mealPlans", mealPlanId, "rotations");
  const latestQuery = query(
    rotationsRef,
    orderBy("sequenceNumber", "desc"),
    limit(1)
  );

  const snapshot = await getDocs(latestQuery);

  if (snapshot.empty) {
    return 1;
  }

  const latestRotation = snapshot.docs[0].data() as Rotation;
  return latestRotation.sequenceNumber + 1;
}

async function getMostRecentCompletedRotationMealIds(
  mealPlanId: string
): Promise<Set<string>> {
  const rotationsRef = collection(db, "mealPlans", mealPlanId, "rotations");
  const completedQuery = query(
    rotationsRef,
    where("status", "==", "completed"),
    orderBy("sequenceNumber", "desc"),
    limit(1)
  );

  const completedSnapshot = await getDocs(completedQuery);

  if (completedSnapshot.empty) {
    return new Set<string>();
  }

  const completedRotationId = completedSnapshot.docs[0].id;

  const rotationMealsRef = collection(
    db,
    "mealPlans",
    mealPlanId,
    "rotations",
    completedRotationId,
    "meals"
  );

  const rotationMealsSnapshot = await getDocs(rotationMealsRef);

  return new Set<string>(
    rotationMealsSnapshot.docs.map(
      (docSnap) => (docSnap.data() as RotationMeal).mealId
    )
  );
}

function buildAutoSwapCandidatePool(
  eligibleMeals: MealDoc[],
  currentMealsExcludingTarget: RotationListItem[],
  targetMealId: string,
  previousCompletedMealIds: Set<string>,
  excludePreviousCompleted: boolean
): MealDoc[] {
  const currentMealIds = new Set(
    currentMealsExcludingTarget.map((meal) => meal.mealId)
  );

  return eligibleMeals.filter((meal) => {
    if (meal.id === targetMealId) {
      return false;
    }

    if (currentMealIds.has(meal.id)) {
      return false;
    }

    if (excludePreviousCompleted && previousCompletedMealIds.has(meal.id)) {
      return false;
    }

    return true;
  });
}

function chooseAutoSwapMeal(
  candidates: MealDoc[],
  currentMealsExcludingTarget: RotationListItem[]
): MealDoc {
  if (candidates.length === 0) {
    throw new Error("No eligible meals were available for Auto Swap.");
  }

  const usedProteins = new Set(
    currentMealsExcludingTarget
      .map((meal) => normalize(meal.protein || ""))
      .filter(Boolean)
  );

  const usedCuisines = new Set(
    currentMealsExcludingTarget
      .map((meal) => normalize(meal.cuisine || ""))
      .filter(Boolean)
  );

  const weightedPool = candidates.map((meal) => ({
    item: meal,
    weight: buildMealWeight(meal, usedProteins, usedCuisines),
  }));

  return weightedRandomPick(weightedPool);
}

export async function replaceMealInActiveRotation(
  mealPlanId: string,
  rotationMealId: string,
  newMealId: string
): Promise<void> {
  const activeRotation = await getActiveRotation(mealPlanId);

  if (!activeRotation) {
    throw new Error("No active rotation found.");
  }

  const mealAlreadyExistsInRotation = activeRotation.meals.some(
    (meal) =>
      meal.mealId === newMealId && meal.rotationMealId !== rotationMealId
  );

  if (mealAlreadyExistsInRotation) {
    throw new Error("That meal is already in the current rotation.");
  }

  const mealRef = doc(db, "mealPlans", mealPlanId, "meals", newMealId);
  const mealSnapshot = await getDoc(mealRef);

  if (!mealSnapshot.exists()) {
    throw new Error("Selected meal was not found.");
  }

  const rotationMealRef = doc(
    db,
    "mealPlans",
    mealPlanId,
    "rotations",
    activeRotation.rotationId,
    "meals",
    rotationMealId
  );

  await updateDoc(rotationMealRef, {
    mealId: newMealId,
  });
}

export async function autoSwapMealInActiveRotation(
  mealPlanId: string,
  rotationMealId: string
): Promise<void> {
  const activeRotation = await getActiveRotation(mealPlanId);

  if (!activeRotation) {
    throw new Error("No active rotation found.");
  }

  const targetMeal = activeRotation.meals.find(
    (meal) => meal.rotationMealId === rotationMealId
  );

  if (!targetMeal) {
    throw new Error("Rotation meal not found.");
  }

  const currentMealsExcludingTarget = activeRotation.meals.filter(
    (meal) => meal.rotationMealId !== rotationMealId
  );

  const [eligibleMeals, previousCompletedMealIds] = await Promise.all([
    getEligibleMeals(mealPlanId),
    getMostRecentCompletedRotationMealIds(mealPlanId),
  ]);

  let candidates = buildAutoSwapCandidatePool(
    eligibleMeals,
    currentMealsExcludingTarget,
    targetMeal.mealId,
    previousCompletedMealIds,
    true
  );

  if (candidates.length === 0) {
    candidates = buildAutoSwapCandidatePool(
      eligibleMeals,
      currentMealsExcludingTarget,
      targetMeal.mealId,
      previousCompletedMealIds,
      false
    );
  }

  if (candidates.length === 0) {
    throw new Error("No eligible meals were available for Auto Swap.");
  }

  const chosenMeal = chooseAutoSwapMeal(candidates, currentMealsExcludingTarget);

  await replaceMealInActiveRotation(
    mealPlanId,
    rotationMealId,
    chosenMeal.id
  );
}

export async function getActiveRotation(
  mealPlanId: string
): Promise<ActiveRotationResult | null> {
  const rotationsRef = collection(db, "mealPlans", mealPlanId, "rotations");
  const activeQuery = query(
    rotationsRef,
    where("status", "==", "active"),
    limit(1)
  );

  const activeSnapshot = await getDocs(activeQuery);

  if (activeSnapshot.empty) {
    return null;
  }

  const rotationDoc = activeSnapshot.docs[0];
  const rotationId = rotationDoc.id;
  const rotation = rotationDoc.data() as Rotation;

  const rotationMealsRef = collection(
    db,
    "mealPlans",
    mealPlanId,
    "rotations",
    rotationId,
    "meals"
  );

  const rotationMealsQuery = query(rotationMealsRef, orderBy("order", "asc"));
  const rotationMealsSnapshot = await getDocs(rotationMealsQuery);

  const rotationMeals = rotationMealsSnapshot.docs.map((docSnap) => ({
    rotationMealId: docSnap.id,
    ...(docSnap.data() as RotationMeal),
  }));

  const mealDocs = await Promise.all(
    rotationMeals.map((rotationMeal) =>
      getDoc(doc(db, "mealPlans", mealPlanId, "meals", rotationMeal.mealId))
    )
  );

  const meals: RotationListItem[] = rotationMeals
    .map((rotationMeal, index) => {
      const mealSnap = mealDocs[index];

      if (!mealSnap.exists()) {
        return null;
      }

      const mealData = mealSnap.data() as Meal;

      return {
        rotationMealId: rotationMeal.rotationMealId,
        mealId: rotationMeal.mealId,
        order: rotationMeal.order,
        status: rotationMeal.status,
        name: mealData.name,
        protein: mealData.protein,
        cuisine: mealData.cuisine,
        include: mealData.include,
        notes: mealData.notes,
        favoriteScore: mealData.favoriteScore,
      };
    })
    .filter((item): item is RotationListItem => item !== null);

  return {
    rotationId,
    rotation,
    meals,
  };
}

export async function generateActiveRotation(
  mealPlanId: string
): Promise<ActiveRotationResult> {
  const existingActive = await getActiveRotation(mealPlanId);

  if (existingActive) {
    throw new Error("An active rotation already exists.");
  }

  const rotationSize = await getRotationSize(mealPlanId);
  const eligibleMeals = await getEligibleMeals(mealPlanId);

  if (eligibleMeals.length === 0) {
    throw new Error("There are no included meals available to build a rotation.");
  }

  const selectedMeals = buildRotationMeals(eligibleMeals, rotationSize);
  const nextSequenceNumber = await getNextSequenceNumber(mealPlanId);

  const rotationsRef = collection(db, "mealPlans", mealPlanId, "rotations");
  const newRotationRef = doc(rotationsRef);

  const batch = writeBatch(db);

  const newRotation: Rotation = {
    sequenceNumber: nextSequenceNumber,
    mealCount: selectedMeals.length,
    status: "active",
  };

  batch.set(newRotationRef, newRotation);

  selectedMeals.forEach((meal, index) => {
    const rotationMealsRef = collection(
      db,
      "mealPlans",
      mealPlanId,
      "rotations",
      newRotationRef.id,
      "meals"
    );

    const rotationMealRef = doc(rotationMealsRef);

    const rotationMeal: RotationMeal = {
      mealId: meal.id,
      order: index + 1,
      status: "planned",
    };

    batch.set(rotationMealRef, rotationMeal);
  });

  await batch.commit();

  const createdRotation = await getActiveRotation(mealPlanId);

  if (!createdRotation) {
    throw new Error("Rotation was created, but could not be reloaded.");
  }

  return createdRotation;
}