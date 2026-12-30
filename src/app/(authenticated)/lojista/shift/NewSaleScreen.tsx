import { AddProductModal } from "@/components/lojista/modals/AddProductModal";
import { CancelSaleModal } from "@/components/lojista/modals/CancelSaleModal";
import { CheckoutModal } from "@/components/lojista/modals/CheckoutSaleModal";
import { EditProductModal } from "@/components/lojista/modals/EditProductModal";
import { ProductCard } from "@/components/shared/productCard";
import { ScreenTemplate } from "@/components/templates/screen-template";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { CartItem, getItemTotal, useShift } from "@/contexts/ShiftContext";
import { Role } from "@/types/role.type";
import { useRouter } from "expo-router";
import { CirclePlus } from "lucide-react-native";
import { useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";

export default function NewSaleScreen() {
  const role: Role = "lojista";
  const colors = roleConfig[role];
  const router = useRouter();

  const {
    currentCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    cartTotal,
    clearCart,
  } = useShift();

  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [isCancelSaleVisible, setCancelSaleModalVisible] = useState(false);
  const [isCheckoutModalVisible, setCheckoutModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);

  return (
    <ScreenTemplate
      navbar={{
        appRole: role,
        title: "Nova Venda",
        showBack: true,
      }}
      isStatic
      className="bg-general-bg"
      contentClassName="flex-1"
    >
      <View className="flex-1 pt-4">
        {/* Adicionar Produto */}
        <TouchableOpacity
          className="w-full flex-row justify-between items-center py-4 border-b border-lojista-main mb-6"
          onPress={() => setAddModalVisible(true)}
        >
          <Text className="text-lojista-main font-poppins-regular text-lg">
            Adicionar Produto
          </Text>
          <CirclePlus size={24} color={colors.main} strokeWidth={1.5} />
        </TouchableOpacity>

        {/* Lista de Produtos Selecionados */}
        <View className="flex-1">
          <Text className="text-lojista-main font-poppins-medium text-lg mb-4">
            Produtos Selecionados
          </Text>

          <FlatList
            data={currentCart}
            keyExtractor={(item, index) => `${item.product.id}-${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListEmptyComponent={
              <View className="flex-1 items-center pt-10">
                <Text className="text-center font-poppins-medium text-md text-lojista-dark/50 leading-snug">
                  Nenhum produto adicionado{"\n"}à venda até o momento.
                </Text>
              </View>
            }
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
                onPress={() => setEditingItem(item)}
              />
            )}
          />
        </View>

        {/* Total da venda */}
        {currentCart.length > 0 && (
          <View className="flex-row items-center justify-between border-t border-lojista-surface pt-4">
            <Text className="font-poppins-medium text-lg text-lojista-dark">
              Total
            </Text>
            <Text className="font-poppins-semibold text-lg text-lojista-main">
              R$ {cartTotal.toFixed(2).replace(".", ",")}
            </Text>
          </View>
        )}

        {/* Botões do Rodapé */}
        <View className="flex-row justify-between py-4 bg-general-bg gap-4">
          <Button
            appRole={role}
            variant="outline"
            onPress={() => setCancelSaleModalVisible(true)}
          >
            <Text>Cancelar</Text>
          </Button>

          <Button
            appRole={role}
            variant="default"
            onPress={() => setCheckoutModalVisible(true)}
            disabled={currentCart.length === 0}
          >
            <Text>Finalizar Venda</Text>
          </Button>
        </View>
      </View>

      {/* Modais */}
      <AddProductModal
        visible={isAddModalVisible}
        onClose={() => setAddModalVisible(false)}
        onConfirm={(newItem) => {
          addToCart(newItem);
        }}
      />

      <EditProductModal
        visible={!!editingItem}
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onConfirm={(productId, updates) => {
          updateCartItem(productId, updates);
        }}
        onRemove={(productId) => {
          removeFromCart(productId);
        }}
      />

      <CancelSaleModal
        role="lojista"
        visible={isCancelSaleVisible}
        onClose={() => setCancelSaleModalVisible(false)}
        onConfirm={async () => {
          setCancelSaleModalVisible(false);
          await clearCart();
          router.replace("/(authenticated)/lojista/shift/ActiveShiftScreen");
        }}
      />

      <CheckoutModal
        visible={isCheckoutModalVisible}
        onClose={() => setCheckoutModalVisible(false)}
      />
    </ScreenTemplate>
  );
}
