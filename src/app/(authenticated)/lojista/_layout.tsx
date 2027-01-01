import { ShiftProvider } from "@/contexts/ShiftContext";
import { Stack } from "expo-router";
import { View } from "react-native";

export default function LojistaLayout() {
  return (
    <View className="flex-1 bg-general-bg">
      <ShiftProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </ShiftProvider>
    </View>
  );
}
