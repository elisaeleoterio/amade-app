import { ProductCard } from "@/components/shared/productCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import {
  CartItem,
  clampQuantity,
  MAX_ITEM_QUANTITY,
  MIN_ITEM_QUANTITY,
} from "@/contexts/ShiftContext";
import { fetchMockProducts, Product } from "@/mocks/productMock";
import { Role } from "@/types/role.type";
import { Check, ChevronDown, Minus, Plus, Search } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Modal, ScrollView, TouchableOpacity, View } from "react-native";

interface AddProductModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (cartItem: CartItem) => void;
}

const PAYMENT_METHODS = ["Dinheiro", "Crédito", "Débito", "PIX"];
const PAYMENT_PLACEHOLDER = "Selecionar pagamento";

export const AddProductModal = ({
  visible,
  onClose,
  onConfirm,
}: AddProductModalProps) => {
  const role: Role = "lojista";
  const colors = roleConfig[role];

  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_PLACEHOLDER);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hasDiscount, setHasDiscount] = useState<boolean | null>(null);
  const [discountValue, setDiscountValue] = useState("");
  const [discountPerc, setDiscountPerc] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState("1");
  const quantityNumber = parseInt(quantity, 10) || MIN_ITEM_QUANTITY;

  useEffect(() => {
    if (visible) {
      const loadProducts = async () => {
        const data = await fetchMockProducts();
        setProducts(data);
      };
      loadProducts();
    }
  }, [visible]);

  const filteredProducts = products.filter((item) => {
    if (searchQuery.length < 2) return false;

    return (
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (previewProduct) {
      setPreviewProduct(null);
    }
  };

  const handleQuantityChange = (text: string) => {
    const digits = text.replace(/\D/g, "");
    if (digits === "") {
      setQuantity("");
      return;
    }
    setQuantity(String(clampQuantity(parseInt(digits, 10))));
  };

  const handleQuantityBlur = () => {
    if (quantity === "") setQuantity(String(MIN_ITEM_QUANTITY));
  };

  const changeQuantity = (delta: number) =>
    setQuantity(String(clampQuantity(quantityNumber + delta)));

  const handleSelectProduct = (product: Product) => {
    setPreviewProduct(product);
    setSearchQuery(product.title);
  };

  const handleConfirm = () => {
    if (!previewProduct) {
      setErrorMessage("Nenhum produto selecionado.");
      return;
    }
    if (paymentMethod === PAYMENT_PLACEHOLDER) {
      setErrorMessage("Selecione uma forma de pagamento.");
      return;
    }

    const qtd = clampQuantity(parseInt(quantity, 10));

    let finalPrice = previewProduct.price;
    let type: "value" | "percentage" = "value";
    let dValue = 0;

    if (hasDiscount) {
      if (discountValue) {
        dValue = parseFloat(discountValue.replace(",", "."));
        finalPrice -= dValue;
        type = "value";
      } else if (discountPerc) {
        dValue = parseFloat(discountPerc.replace(",", "."));
        finalPrice -= finalPrice * (dValue / 100);
        type = "percentage";
      } else {
        setErrorMessage("Insira o valor do desconto.");
        return;
      }
    }

    setErrorMessage("");

    const newItem: CartItem = {
      product: previewProduct,
      paymentMethod,
      hasDiscount: !!hasDiscount,
      discountType: type,
      discountValue: dValue,
      finalPrice: Math.max(0, finalPrice),
      quantity: qtd,
    };

    onConfirm(newItem);
    resetAndClose();
  };

  const resetAndClose = () => {
    setSearchQuery("");
    setPaymentMethod(PAYMENT_PLACEHOLDER);
    setHasDiscount(null);
    setDiscountValue("");
    setDiscountPerc("");
    setPreviewProduct(null);
    setQuantity("1");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={resetAndClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <View className="h-[90%] w-full rounded-t-[32px] bg-general-bg px-6 pt-6 pb-8 shadow-xl">
          <Text className="mb-6 text-center font-poppins-medium text-lg text-lojista-main border-b border-lojista-surface pb-4">
            Selecionar Novo Produto
          </Text>

          <ScrollView
            showsVerticalScrollIndicator={false}
            className="flex-1 mb-4"
            keyboardShouldPersistTaps="handled"
            style={{ paddingBottom: 60 }}
          >
            <View className="mb-4 z-50">
              <Text className="mb-2 font-poppins-medium text-md text-lojista-dark">
                Buscar Produto (Nome ou Código)
              </Text>
              {/* TODO arrumr borda para engoblar certo */}
              <View className="h-12 flex-row items-center rounded-2xl bg-lojista-main/5 px-4">
                <Input
                  appRole={role}
                  placeholder="Nome ou Código do Produto"
                  placeholderTextColor={colors.main}
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                  className="flex-1 font-poppins-regular text-md text-lojista-main bg-transparent"
                />
                <Search size={20} color={colors.main} />
              </View>

              {searchQuery.length >= 2 && !previewProduct && (
                <View className="absolute top-[75px] w-full max-h-56 rounded-xl bg-white shadow-lg elevation-5 border border-gray-100 overflow-hidden z-50">
                  <ScrollView
                    keyboardShouldPersistTaps="handled"
                    nestedScrollEnabled
                  >
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          className="border-b border-gray-100 p-3 flex-row items-center justify-between"
                          onPress={() => handleSelectProduct(item)}
                        >
                          <View className="flex-1 pr-2">
                            <Text
                              className="font-poppins-medium text-[14px] text-lojista-dark"
                              numberOfLines={1}
                            >
                              {item.title}
                            </Text>

                            <Text
                              className="font-poppins-regular text-[12px] text-gray-500"
                              numberOfLines={1}
                            >
                              Cód: {item.id} • Artesão: {item.artistName}
                            </Text>
                          </View>
                          <Text className="font-poppins-medium text-[14px] text-lojista-main">
                            R$ {item.price.toFixed(2).replace(".", ",")}
                          </Text>
                        </TouchableOpacity>
                      ))
                    ) : (
                      <View className="p-4 items-center">
                        <Text className="font-poppins-regular text-[14px] text-gray-500">
                          Nenhum produto encontrado
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                </View>
              )}
            </View>

            <View className="mb-4 z-40">
              <Text className="mb-1 font-poppins-medium text-md text-lojista-dark">
                Selecione forma de pagamento
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                className="h-12 w-3/4 flex-row items-center justify-between rounded-2xl bg-gray-100 px-4"
              >
                <Text className="font-poppins-regular text-[15px] text-gray-500">
                  {paymentMethod}
                </Text>
                <ChevronDown size={20} color={colors.dark} />
              </TouchableOpacity>

              {isDropdownOpen && (
                <View className="absolute top-[70px] z-50 w-3/4 rounded-xl bg-general-bg shadow-lg elevation-5 border border-gray-100 overflow-hidden">
                  {PAYMENT_METHODS.map((method) => (
                    <TouchableOpacity
                      key={method}
                      className="border-b border-gray-100 p-3"
                      onPress={() => {
                        setPaymentMethod(method);
                        setIsDropdownOpen(false);
                      }}
                    >
                      <Text className="font-poppins-regular text-[14px] text-lojista-wine">
                        {method}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View className="mb-6">
              <Text className="mb-2 font-poppins-medium text-md text-lojista-dark">
                Quantidade
              </Text>
              <View className="flex-row items-center gap-3">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => changeQuantity(-1)}
                  disabled={quantityNumber <= MIN_ITEM_QUANTITY}
                  className={`h-10 w-10 items-center justify-center rounded-xl border border-lojista-surface ${quantityNumber <= MIN_ITEM_QUANTITY ? "opacity-40" : ""}`}
                >
                  <Minus size={18} color={colors.main} />
                </TouchableOpacity>
                <Input
                  appRole={role}
                  className="h-10 w-20 border border-lojista-surface rounded-xl text-center font-poppins-regular text-[15px]"
                  keyboardType="number-pad"
                  maxLength={3}
                  value={quantity}
                  onChangeText={handleQuantityChange}
                  onBlur={handleQuantityBlur}
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => changeQuantity(1)}
                  disabled={quantityNumber >= MAX_ITEM_QUANTITY}
                  className={`h-10 w-10 items-center justify-center rounded-xl border border-lojista-surface ${quantityNumber >= MAX_ITEM_QUANTITY ? "opacity-40" : ""}`}
                >
                  <Plus size={18} color={colors.main} />
                </TouchableOpacity>
              </View>
              <Text className="mt-1 font-poppins-regular text-[12px] text-gray-400">
                Máximo de {MAX_ITEM_QUANTITY} unidades
              </Text>
            </View>

            <View className="mb-6 z-10">
              <Text className="mb-2 font-poppins-medium text-[15px] text-lojista-dark">
                Esse produto possuí desconto?
              </Text>
              <View className="flex-row items-center gap-6 mb-2">
                <TouchableOpacity
                  onPress={() => setHasDiscount(true)}
                  className="flex-row items-center gap-2"
                >
                  <View
                    className={`w-5 h-5 rounded-[4px] border ${hasDiscount === true ? "bg-lojista-main border-lojista-main" : "border-gray-400"} items-center justify-center`}
                  >
                    {hasDiscount === true && <Check size={14} color="#FFF" />}
                  </View>
                  <Text className="font-poppins-regular text-[15px] text-lojista-dark">
                    Sim
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setHasDiscount(false)}
                  className="flex-row items-center gap-2"
                >
                  <View
                    className={`w-5 h-5 rounded-[4px] border ${hasDiscount === false ? "bg-lojista-main border-lojista-main" : "border-gray-400"} items-center justify-center`}
                  >
                    {hasDiscount === false && <Check size={14} color="#FFF" />}
                  </View>
                  <Text className="font-poppins-regular text-[15px] text-lojista-dark">
                    Não
                  </Text>
                </TouchableOpacity>
              </View>

              {hasDiscount && (
                <>
                  <Text className="font-poppins-regular text-[12px] text-gray-400 mb-2 leading-tight">
                    Insira o valor do desconto em R$ ou a porcentagem
                  </Text>
                  <View className="flex-row items-center gap-3">
                    <Text className="font-poppins-medium text-[15px] text-lojista-dark">
                      R$
                    </Text>
                    <Input
                      appRole={role}
                      className="h-10 w-20 border border-lojista-surface rounded-xl text-center font-poppins-regular text-[15px]"
                      keyboardType="numeric"
                      value={discountValue}
                      onChangeText={(t) => {
                        setDiscountValue(t);
                        setDiscountPerc("");
                      }}
                    />
                    <Text className="font-poppins-regular text-[14px] text-gray-500 mx-1">
                      ou
                    </Text>
                    <Input
                      appRole={role}
                      className="h-10 w-20 border border-lojista-surface rounded-xl text-center font-poppins-regular text-[15px]"
                      keyboardType="numeric"
                      value={discountPerc}
                      onChangeText={(t) => {
                        setDiscountPerc(t);
                        setDiscountValue("");
                      }}
                    />
                    <Text className="font-poppins-medium text-[15px] text-lojista-dark">
                      %
                    </Text>
                  </View>
                </>
              )}
            </View>

            {previewProduct && (
              <View className="pt-4 border-t border-lojista-surface mt-2">
                <Text className="font-poppins-medium text-[13px] text-lojista-main mb-2">
                  Produto de: {previewProduct.artistName}
                </Text>

                <ProductCard
                  role={role}
                  title={previewProduct.title}
                  code={previewProduct.id}
                  price={previewProduct.price}
                  imageUrl={previewProduct.imageUrls[0]}
                  status={previewProduct.status}
                />
              </View>
            )}
          </ScrollView>

          {errorMessage ? (
            <Text className="mt-2 text-center font-poppins-medium text-[14px] text-red-500">
              {errorMessage}
            </Text>
          ) : null}

          {/* Botões do Rodapé */}
          <View className="mt-4 flex-row justify-between gap-4">
            <View className="flex-1">
              <Button appRole={role} variant="outline" onPress={resetAndClose}>
                <Text>Cancelar</Text>
              </Button>
            </View>
            <View className="flex-1">
              <Button appRole={role} variant="default" onPress={handleConfirm}>
                <Text>Confirmar</Text>
              </Button>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};
