//mealService.ts

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";

import { db } from "@/src/firebase/firebase";
import { Meal } from "@/src/models/models";

export type MealWithId = Meal & {
  id: string;
};

export async function createMeal(
  mealPlanId: string,
  meal: Meal
): Promise<string> {
  const mealsRef = collection(db, "mealPlans", mealPlanId, "meals");
  const docRef = await addDoc(mealsRef, meal);
  return docRef.id;
}

export async function getMealsForMealPlan(
  mealPlanId: string
): Promise<MealWithId[]> {
  const mealsRef = collection(db, "mealPlans", mealPlanId, "meals");
  const mealsQuery = query(mealsRef, orderBy("name"));
  const snapshot = await getDocs(mealsQuery);

  return snapshot.docs.map((docSnapshot) => ({
    id: docSnapshot.id,
    ...(docSnapshot.data() as Meal),
  }));
}

export async function getMealById(
  mealPlanId: string,
  mealId: string
): Promise<MealWithId | null> {
  const mealRef = doc(db, "mealPlans", mealPlanId, "meals", mealId);
  const snapshot = await getDoc(mealRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...(snapshot.data() as Meal),
  };
}

export async function updateMeal(
  mealPlanId: string,
  mealId: string,
  updates: Partial<Meal>
): Promise<void> {
  const mealRef = doc(db, "mealPlans", mealPlanId, "meals", mealId);
  await updateDoc(mealRef, updates);
}

export async function updateMealInclude(
  mealPlanId: string,
  mealId: string,
  include: boolean
): Promise<void> {
  const mealRef = doc(db, "mealPlans", mealPlanId, "meals", mealId);
  await updateDoc(mealRef, { include });
}

export async function deleteMeal(
  mealPlanId: string,
  mealId: string
): Promise<void> {
  const mealRef = doc(db, "mealPlans", mealPlanId, "meals", mealId);
  await deleteDoc(mealRef);
}