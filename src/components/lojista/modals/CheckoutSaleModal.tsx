import { ProductCard } from "@/components/shared/productCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { Sale, useShift } from "@/contexts/ShiftContext";
import { Role } from "@/types/role.type";
import { useRouter } from "expo-router";
import { FlatList, Modal, View } from "react-native";

interface CheckoutModalProps {
  visible: boolean;
  onClose: () => void;
}

export const CheckoutModal = ({ visible, onClose }: CheckoutModalProps) => {
  const role: Role = "lojista";
  const colors = roleConfig[role];
  const router = useRouter();

  const { currentCart, addSaleToShift, clearCart } = useShift();

  const formatCurrency = (value: number) =>
    `R$${value.toFixed(2).replace(".", ",")}`;

  const subtotal = currentCart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );

  const total = currentCart.reduce(
    (acc, item) => acc + item.finalPrice * item.quantity,
    0,
  );

  const totalDiscount = Math.max(0, subtotal - total);

  const discountedItems = currentCart
    .map((item) => {
      const itemDiscount =
        (item.product.price - item.finalPrice) * item.quantity;
      return {
        code: item.product.id,
        discountAmount: Math.max(0, itemDiscount),
      };
    })
    .filter((entry) => entry.discountAmount > 0);

  const handleConfirm = () => {
    if (currentCart.length === 0) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;

    const newSale: Sale = {
      id: `SALE-${Date.now()}`,
      time: timeStr,
      items: currentCart,
      total,
    };

    addSaleToShift(newSale);
    clearCart();
    toast.success("Venda finalizada com sucesso!");
    onClose();
    router.replace("/(authenticated)/lojista/shift/ActiveShiftScreen");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/50 px-4">
        <View className="h-[85%] w-full rounded-[32px] bg-general-bg px-6 pt-6 pb-8 shadow-xl">
          {/* Cabeçalho */}
          <Text className="mb-4 text-center font-poppins-medium text-lg text-lojista-main border-b border-lojista-surface pb-4">
            Finalizar Venda
          </Text>

          {/* Lista Rolável de Produtos */}
          <FlatList
            data={currentCart}
            keyExtractor={(item, index) => `${item.product.id}-${index}`}
            showsVerticalScrollIndicator={true}
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 16 }}
            renderItem={({ item }) => (
              <ProductCard
                role={role}
                title={item.product.title}
                code={item.product.id}
                price={item.product.price}
                imageUrl={item.product.imageUrls[0]}
                status={item.product.status}
                paymentMethod={item.paymentMethod}
                quantity={item.quantity}
              />
            )}
          />

          {/* Resumo Financeiro */}
          <View className="border-t border-lojista-main/40 pt-4 mt-2">
            <View className="flex-row items-center justify-between mb-1">
              <Text className="font-poppins-regular text-2xl text-lojista-dark">
                Subtotal
              </Text>
              <Text className="font-poppins-regular text-2xl text-lojista-dark">
                {formatCurrency(subtotal)}
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="font-poppins-regular text-xl text-lojista-dark">
                Descontos
              </Text>
              <Text className="font-poppins-regular text-xl text-toaster-warning">
                {formatCurrency(totalDiscount)}
              </Text>
            </View>

            {discountedItems.length > 0 && (
              <View className="mt-1 mb-2 gap-0.5">
                {discountedItems.map((disc, idx) => (
                  <View
                    key={`${disc.code}-${idx}`}
                    className="flex-row items-center justify-between"
                  >
                    <Text className="font-poppins-regular text-base text-gray-500">
                      {disc.code}
                    </Text>
                    <Text className="font-poppins-regular text-base text-amber-500">
                      {formatCurrency(disc.discountAmount)}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View className="flex-row items-center justify-between mt-2">
              <Text className="font-poppins-semibold text-3xl text-lojista-dark">
                Total
              </Text>
              <Text className="font-poppins-semibold text-3xl text-lojista-dark">
                {formatCurrency(total)}
              </Text>
            </View>
          </View>

          {/* Botões do Rodapé */}
          <View className="mt-5 flex-row justify-between gap-4">
            <Button appRole={role} variant="outline" onPress={onClose}>
              <Text>Cancelar</Text>
            </Button>
            <Button appRole={role} variant="default" onPress={handleConfirm}>
              <Text>Confirmar</Text>
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};
