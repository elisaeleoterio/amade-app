import { CustomTabBar } from "@/components/templates/CustomTabBar";
import { Tabs, useRouter } from "expo-router";

export default function LojistaTabsLayout() {
  const router = useRouter();

  return (
    <Tabs
      tabBar={(props) => (
        <CustomTabBar
          {...props}
          role="lojista"
          onLogoutPress={() => router.replace("/(authenticated)/roleSelect")}
        />
      )}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Início" }} />
      <Tabs.Screen name="profile" options={{ title: "Meu Perfil" }} />
    </Tabs>
  );
}
