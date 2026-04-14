import { router, usePathname } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { AppStyles } from "@/styles/AppStyles";

type NavItem = {
  label: string;
  route: "/" | "/catalog" | "/rotation" | "/settings";
};

const navItems: NavItem[] = [
  { label: "Home", route: "/" },
  { label: "Catalog", route: "/catalog" },
  { label: "Rotation", route: "/rotation" },
  { label: "Settings", route: "/settings" },
];

export function AppFooter() {
  const pathname = usePathname();

  return (
    <View style={AppStyles.footerContainer}>
      {navItems.map((item) => {
        const isActive = pathname === item.route;

        return (
          <Pressable
            key={item.route}
            onPress={() => router.push(item.route)}
            style={AppStyles.footerItem}
          >
            <Text
              style={[
                AppStyles.footerText,
                isActive && AppStyles.footerTextActive,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}