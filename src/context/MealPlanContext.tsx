//MealPlanContext.tsx

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "@/src/context/AuthContext";
import {
  ensureUserProfile,
  getUserMealPlans,
} from "@/src/services/userService";

type MealPlanStatus = "checking" | "hasMealPlan" | "noMealPlan";

type MealPlanContextType = {
  mealPlanId: string | null;
  status: MealPlanStatus;
  refreshMealPlanState: () => Promise<void>;
};

const MealPlanContext = createContext<MealPlanContextType | undefined>(
  undefined
);

type MealPlanProviderProps = {
  children: ReactNode;
};

export function MealPlanProvider({ children }: MealPlanProviderProps) {
  const { user, loading: authLoading } = useAuth();

  const [mealPlanId, setMealPlanId] = useState<string | null>(null);
  const [resolvedForUid, setResolvedForUid] = useState<string | null>(null);
  const [resolvedStatus, setResolvedStatus] =
    useState<MealPlanStatus>("noMealPlan");

  const currentUid = user?.uid ?? null;

  const status: MealPlanStatus = !currentUid
    ? "noMealPlan"
    : resolvedForUid !== currentUid
    ? "checking"
    : resolvedStatus;

  const refreshMealPlanState = async () => {
    if (authLoading) {
      return;
    }

    const uid = user?.uid ?? null;

    if (!uid) {
      setMealPlanId(null);
      setResolvedForUid(null);
      setResolvedStatus("noMealPlan");
      return;
    }

    try {
      await ensureUserProfile(uid, user?.email ?? "");
      const mealPlans = await getUserMealPlans(uid);

      if (mealPlans.length > 0) {
        setMealPlanId(mealPlans[0].mealPlanId);
        setResolvedStatus("hasMealPlan");
      } else {
        setMealPlanId(null);
        setResolvedStatus("noMealPlan");
      }

      setResolvedForUid(uid);
    } catch (error) {
      console.log("Meal plan bootstrap failed:", error);
      setMealPlanId(null);
      setResolvedStatus("noMealPlan");
      setResolvedForUid(uid);
    }
  };

  useEffect(() => {
    if (authLoading) {
      return;
    }

    void refreshMealPlanState();
  }, [authLoading, currentUid]);

  return (
    <MealPlanContext.Provider
      value={{
        mealPlanId,
        status,
        refreshMealPlanState,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const context = useContext(MealPlanContext);

  if (!context) {
    throw new Error("useMealPlan must be used within a MealPlanProvider");
  }

  return context;
}