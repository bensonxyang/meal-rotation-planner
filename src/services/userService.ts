import {
    collection,
    doc,
    getDoc,
    getDocs,
    query,
    setDoc,
    where,
} from "firebase/firestore";

import { db } from "@/src/firebase/firebase";
import {
    UserMealPlanMembership,
    UserProfile,
} from "@/src/models/models";

export type UserMealPlanLookup = {
  mealPlanId: string;
  role: UserMealPlanMembership["role"];
};

export async function ensureUserProfile(
  uid: string,
  email: string
): Promise<void> {
  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return;
  }

  const userProfile: UserProfile = {
    email,
  };

  await setDoc(userRef, userProfile);
}

export async function getUserMealPlans(
  uid: string
): Promise<UserMealPlanLookup[]> {
  const membershipsRef = collection(db, "users", uid, "mealPlans");
  const snapshot = await getDocs(membershipsRef);

  return snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data() as UserMealPlanMembership;

    return {
      mealPlanId: docSnapshot.id,
      role: data.role,
    };
  });
}

export async function findUserByEmail(email: string): Promise<{
  uid: string;
  profile: UserProfile;
} | null> {
  const usersRef = collection(db, "users");
  const usersQuery = query(usersRef, where("email", "==", email.trim()));

  const snapshot = await getDocs(usersQuery);

  if (snapshot.empty) {
    return null;
  }

  const firstMatch = snapshot.docs[0];

  return {
    uid: firstMatch.id,
    profile: firstMatch.data() as UserProfile,
  };
}