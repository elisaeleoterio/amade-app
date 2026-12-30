import { CancelShiftModal } from "@/components/lojista/modals/CancelShiftModal";
import { CloseShiftModal } from "@/components/lojista/modals/CloseShiftModal";
import { SaleCard } from "@/components/lojista/salesCard";
import { ScreenTemplate } from "@/components/templates/screen-template";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { useShift } from "@/contexts/ShiftContext";
import { Role } from "@/types/role.type";
import { useFocusEffect, useRouter } from "expo-router";
import { CirclePlus } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { BackHandler, FlatList, TouchableOpacity, View } from "react-native";

export default function ActiveShiftScreen() {
  const role: Role = "lojista";
  const colors = roleConfig[role];
  const { sales, isShiftActive, cancelShift, shift } = useShift();
  const router = useRouter();
  const [isCancelVisible, setCancelVisible] = useState(false);
  const [isCloseShiftModal, setCloseShiftModal] = useState(false);

  const hasSales = sales.length > 0;

  // Impede de voltar com o retorno nativo do celular
  useFocusEffect(
    useCallback(() => {
      let lastBackPress = 0;
      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          const now = Date.now();
          if (now - lastBackPress < 2000) {
            BackHandler.exitApp();
          } else {
            lastBackPress = now;
            toast.info("Pressione voltar novamente para sair do app.");
          }
          return true;
        },
      );
      return () => backHandler.remove();
    }, []),
  );

  useEffect(() => {
    if (!isShiftActive) {
      router.replace("/(authenticated)/lojista/newShift");
    }
  }, [isShiftActive]);

  if (!isShiftActive) return null;

  return (
    <ScreenTemplate
      navbar={{
        showBack: false,
        appRole: role,
        title: `Turno de ${shift?.date}`,
      }}
      isStatic
      className="bg-general-bg"
      contentClassName="flex-1"
    >
      <View className="flex-1 pt-4">
        {/* Adicionar Nova Venda */}
        <TouchableOpacity
          className="w-full flex-row justify-between items-center py-4 mx-2 rounded-xl mb-8 border-b border-lojista-main"
          onPress={() => router.push("/lojista/shift/NewSaleScreen")}
        >
          <Text className="text-lojista-main font-poppins-regular text-[17px]">
            Adicionar Nova Venda
          </Text>
          <CirclePlus size={24} color={colors.main} strokeWidth={1.5} />
        </TouchableOpacity>

        {/* Lista de Vendas do Turno */}
        {hasSales ? (
          <View className="flex-1">
            <Text className="text-lojista-main font-poppins-semibold text-lg mb-4">
              Vendas até o momento
            </Text>

            <FlatList
              data={sales}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              renderItem={({ item }) => (
                <SaleCard
                  time={item.time}
                  total={item.total}
                  onPress={() => router.push(`/lojista/shift/${item.id}`)}
                />
              )}
            />
          </View>
        ) : (
          <View className="flex-1 items-center pt-10">
            <Text className="font-poppins-regular text-[15px] text-lojista-wine text-center leading-snug">
              Você não possui nenhuma{"\n"}venda até o momento.
            </Text>
          </View>
        )}

        {/* Botões */}
        <View className="flex-row justify-between py-6 bg-general-bg gap-4">
          <Button
            appRole={role}
            variant="outline"
            onPress={() => setCancelVisible(true)}
          >
            <Text>Cancelar</Text>
          </Button>

          <Button
            appRole={role}
            variant="default"
            onPress={() => setCloseShiftModal(true)}
          >
            <Text>Fechar Turno</Text>
          </Button>
        </View>
      </View>

      {/* Modais */}
      <CancelShiftModal
        role="lojista"
        visible={isCancelVisible}
        onClose={() => setCancelVisible(false)}
        onConfirm={async () => {
          setCancelVisible(false);
          await cancelShift();
          router.replace("/(authenticated)/lojista");
        }}
      />
      <CloseShiftModal
        visible={isCloseShiftModal}
        onClose={() => setCloseShiftModal(false)}
        onFinish={async ({ observationType, note }) => {
          await cancelShift();
          router.replace("/(authenticated)/lojista");
        }}
      />
    </ScreenTemplate>
  );
}
