import { Stack } from "expo-router";
import { View } from "react-native";

export default function AdminLayout() {
  return (
    <View className="flex-1 bg-general-bg">
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  );
}
