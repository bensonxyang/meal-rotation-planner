// models/models.ts

export type RotationStatus = "planned" | "active" | "completed";

export type RotationMealStatus = "planned" | "cooked";

export type MealPlanRole = "owner" | "member";

export type UserProfile = {
  email: string;
};

export type UserMealPlanMembership = {
  role: MealPlanRole;
};

export type MealPlan = {
  name: string;
  ownerUid: string;
  rotationSize: number;
};

export type Meal = {
  name: string;
  protein: string;
  cuisine: string;
  include: boolean;
  notes: string;
  favoriteScore: number;
};

export type Rotation = {
  sequenceNumber: number;
  mealCount: number;
  status: RotationStatus;
};

export type RotationMeal = {
  mealId: string;
  order: number;
  status: RotationMealStatus;
};