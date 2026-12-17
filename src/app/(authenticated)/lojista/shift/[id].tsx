import { ProductCard } from "@/components/shared/productCard";
import { ScreenTemplate } from "@/components/templates/screen-template";
import { Text } from "@/components/ui/text";
import { getItemTotal, useShift } from "@/contexts/ShiftContext";
import { Role } from "@/types/role.type";
import { useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, View } from "react-native";

export default function SaleDetailsScreen() {
  const role: Role = "lojista";
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sales } = useShift();

  const sale = sales.find((s) => s.id === id);

  if (!sale) {
    return (
      <ScreenTemplate
        navbar={{
          appRole: role,
          title: "Detalhes da Venda",
        }}
        isStatic
        className="bg-general-bg"
        contentClassName="flex-1 items-center justify-center px-5"
      >
        <Text className="font-poppins-medium text-lg text-lojista-main text-center">
          Venda não encontrada.
        </Text>
      </ScreenTemplate>
    );
  }

  return (
    <ScreenTemplate
      navbar={{
        appRole: role,
        title: `Venda Realizada às ${sale.time}`,
        onBackPress: () =>
          router.replace("/(authenticated)/lojista/shift/ActiveShiftScreen"),
      }}
      isStatic
      className="bg-general-bg"
      contentClassName="flex-1"
    >
      <View className="flex-1 px-5 pt-6">
        <Text className="font-poppins-medium text-lg text-lojista-dark mb-4">
          Produtos Adicionados
        </Text>

        <FlatList
          data={sale.items}
          keyExtractor={(item, index) => `${item.product.id}-${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          renderItem={({ item }) => (
            <ProductCard
              pressable={false}
              role={role}
              title={item.product.title}
              code={item.product.id}
              price={getItemTotal(item)}
              imageUrl={item.product.imageUrls[0]}
              paymentMethod={item.paymentMethod}
              status={item.product.status}
              quantity={item.quantity}
            />
          )}
        />
      </View>
    </ScreenTemplate>
  );
}
