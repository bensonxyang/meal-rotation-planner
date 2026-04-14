import { AppStyles } from "@/styles/AppStyles";
import { Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Welcome to Meal Rotation Planner</Text>
        <Text style={AppStyles.body}>
          This app will help you manage your meal catalog and generate your next rotation.
        </Text>
      </View>

      <View style={AppStyles.card}>
        <Text style={AppStyles.heading}>Coming Soon</Text>
        <Text style={AppStyles.body}>• View your current meal rotation</Text>
        <Text style={AppStyles.body}>• Manage your meal catalog</Text>
        <Text style={AppStyles.body}>• Generate the next rotation</Text>
      </View>
    </View>
  );
}