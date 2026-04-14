import { AppStyles } from "@/styles/AppStyles";
import { Text, View } from "react-native";

export default function RotationScreen() {
  return (
    <View style={AppStyles.screen}>
      <View style={AppStyles.card}>
        <Text style={AppStyles.title}>Rotation</Text>
        <Text style={AppStyles.body}>
          Generate and view your current meal rotation here.
        </Text>
      </View>
    </View>
  );
}