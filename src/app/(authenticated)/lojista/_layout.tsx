import { CustomTabBar } from "@/components/templates/CustomTabBar";
import { ShiftProvider } from "@/contexts/ShiftContext";
import { Tabs, usePathname, useRouter } from "expo-router";
import { View } from "react-native";

export default function LojistaLayout() {
  const router = useRouter();
  const pathname = usePathname();

  // Oculta a TabBar /shift
  const hideTabBar =
    pathname.includes("/shift") || pathname.endsWith("/newShift");

  const handleConfirmLogout = async () => {
    // Lógica de limpar token
    router.replace("/welcome");
  };

  return (
    <View className="flex-1 bg-general-bg">
      <ShiftProvider>
        <Tabs
          tabBar={(props) =>
            hideTabBar ? null : (
              <CustomTabBar
                {...props}
                role="lojista"
                onLogoutPress={() => router.push("/(authenticated)/roleSelect")}
              />
            )
          }
          screenOptions={{ headerShown: false }}
        >
          <Tabs.Screen name="index" options={{ title: "Início" }} />
          <Tabs.Screen name="profile" options={{ title: "Meu Perfil" }} />
        </Tabs>
      </ShiftProvider>
    </View>
  );
}
