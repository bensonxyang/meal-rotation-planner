import { AppStyles } from "@/styles/AppStyles";
import { Text, View } from "react-native";

export default function SettingsScreen() {
  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Settings</Text>
        <Text style={AppStyles.body}>
          Manage your preferences and account settings here.
        </Text>
      </View>
    </View>
  );
}