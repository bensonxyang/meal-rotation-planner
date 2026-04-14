import { router, usePathname } from "expo-router";
import { signOut } from "firebase/auth";
import { Pressable, Text, View } from "react-native";

import { useAuth } from "@/src/context/AuthContext";
import { auth } from "@/src/firebase/firebase";
import { AppStyles } from "@/styles/AppStyles";

const getTitleFromPath = (pathname: string) => {
  if (pathname.startsWith("/meal/")) {
    return "Dish Details";
  }

  switch (pathname) {
    case "/":
      return "Meal Rotation Planner";
    case "/catalog":
      return "Catalog";
    case "/add-dish":
      return "Add Dish";
    case "/rotation":
      return "Rotation";
    case "/settings":
      return "Settings";
    default:
      return "Meal Rotation Planner";
  }
};

export function AppHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const title = getTitleFromPath(pathname);
  const { user } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log("Sign out failed:", error);
    }
  };

  if (isHome) {
    return (
      <View style={AppStyles.headerContainer}>
        <View style={AppStyles.headerHomeRow}>
          <View style={AppStyles.headerHomeLeft}>
            <Text style={AppStyles.headerTitle}>{title}</Text>
            {user?.email ? (
              <Text style={AppStyles.headerSubtitle}>{user.email}</Text>
            ) : null}
          </View>

          <Pressable onPress={handleSignOut} style={AppStyles.headerAction}>
            <Text style={AppStyles.headerActionText}>Sign Out</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={AppStyles.headerContainer}>
      <View style={AppStyles.headerTwoLine}>
        <View style={AppStyles.headerBreadcrumbRow}>
          <Pressable onPress={() => router.push("/")}>
            <Text style={AppStyles.headerLink}>Home</Text>
          </Pressable>

          <Text style={AppStyles.headerSlash}>/</Text>

          <Text
            style={AppStyles.headerCurrentPage}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title}
          </Text>
        </View>

        <View style={AppStyles.headerMetaRow}>
          <Text
            style={AppStyles.headerMetaEmail}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {user?.email ?? ""}
          </Text>

          <Pressable onPress={handleSignOut} style={AppStyles.headerAction}>
            <Text style={AppStyles.headerActionText}>Sign Out</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}