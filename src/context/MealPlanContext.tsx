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

type MealPlanContextType = {
  mealPlanId: string | null;
  hasMealPlan: boolean;
  loading: boolean;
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
  const [hasMealPlan, setHasMealPlan] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshMealPlanState = async () => {
    if (authLoading) {
      return;
    }

    if (!user) {
      setMealPlanId(null);
      setHasMealPlan(false);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      await ensureUserProfile(user.uid, user.email ?? "");
      const mealPlans = await getUserMealPlans(user.uid);

      if (mealPlans.length > 0) {
        setMealPlanId(mealPlans[0].mealPlanId);
        setHasMealPlan(true);
      } else {
        setMealPlanId(null);
        setHasMealPlan(false);
      }
    } catch (error) {
      console.log("Meal plan bootstrap failed:", error);
      setMealPlanId(null);
      setHasMealPlan(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshMealPlanState();
  }, [authLoading, user]);

  return (
    <MealPlanContext.Provider
      value={{ mealPlanId, hasMealPlan, loading, refreshMealPlanState }}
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