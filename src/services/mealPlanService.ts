import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
} from "firebase/firestore";

import { db } from "@/src/firebase/firebase";
import {
    MealPlan,
    UserMealPlanMembership,
} from "@/src/models/models";
import { findUserByEmail } from "@/src/services/userService";

export type MealPlanLookup = MealPlan & {
  id: string;
};

export async function createMealPlanForUser(
  uid: string,
  mealPlanName: string,
  rotationSize = 4
): Promise<string> {
  const mealPlan: MealPlan = {
    name: mealPlanName.trim(),
    ownerUid: uid,
    rotationSize,
  };

  const mealPlanRef = await addDoc(collection(db, "mealPlans"), mealPlan);

  const membership: UserMealPlanMembership = {
    role: "owner",
  };

  await setDoc(doc(db, "users", uid, "mealPlans", mealPlanRef.id), membership);

  return mealPlanRef.id;
}

export async function joinMealPlan(
  uid: string,
  mealPlanId: string
): Promise<void> {
  const membershipRef = doc(db, "users", uid, "mealPlans", mealPlanId);
  const snapshot = await getDoc(membershipRef);

  if (snapshot.exists()) {
    return;
  }

  const membership: UserMealPlanMembership = {
    role: "member",
  };

  await setDoc(membershipRef, membership);
}

export async function getMealPlanById(
  mealPlanId: string
): Promise<MealPlanLookup | null> {
  const mealPlanRef = doc(db, "mealPlans", mealPlanId);
  const snapshot = await getDoc(mealPlanRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...(snapshot.data() as MealPlan),
  };
}

export async function getMealPlansForUser(
  uid: string
): Promise<MealPlanLookup[]> {
  const membershipSnapshot = await getDocs(
    collection(db, "users", uid, "mealPlans")
  );

  const mealPlanIds = membershipSnapshot.docs.map(
    (docSnapshot) => docSnapshot.id
  );

  const mealPlanPromises = mealPlanIds.map((mealPlanId) =>
    getMealPlanById(mealPlanId)
  );

  const mealPlans = await Promise.all(mealPlanPromises);

  return mealPlans.filter(
    (mealPlan): mealPlan is MealPlanLookup => mealPlan !== null
  );
}

export async function findMealPlansByUserEmail(
  email: string
): Promise<MealPlanLookup[]> {
  const foundUser = await findUserByEmail(email);

  if (!foundUser) {
    return [];
  }

  return getMealPlansForUser(foundUser.uid);
}