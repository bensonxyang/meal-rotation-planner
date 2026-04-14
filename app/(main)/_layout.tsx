import { Slot } from "expo-router";
import { View } from "react-native";

import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { AppColors } from "@/styles/AppColors";

export default function MainLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: AppColors.background }}>
      <AppHeader />

      <View style={{ flex: 1, backgroundColor: AppColors.background }}>
        <Slot />
      </View>

      <AppFooter />
    </View>
  );
}