import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { CartItem } from "@/contexts/ShiftContext";
import { Role } from "@/types/role.type";
import { Check, ChevronDown } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";

interface EditProductModalProps {
  visible: boolean;
  item: CartItem | null;
  onClose: () => void;
  onConfirm: (productId: string, updates: Partial<CartItem>) => void;
  onRemove: (productId: string) => void;
}

const PAYMENT_METHODS = ["Dinheiro", "Crédito", "Débito", "PIX"];

export const EditProductModal = ({
  visible,
  item,
  onClose,
  onConfirm,
  onRemove,
}: EditProductModalProps) => {
  const role: Role = "lojista";
  const colors = roleConfig[role];

  const [paymentMethod, setPaymentMethod] = useState("Dinheiro");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hasDiscount, setHasDiscount] = useState<boolean>(false);
  const [discountValue, setDiscountValue] = useState("");
  const [discountPerc, setDiscountPerc] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (visible && item) {
      setPaymentMethod(item.paymentMethod);
      setHasDiscount(item.hasDiscount);
      setIsDropdownOpen(false);
      setErrorMessage("");

      if (item.hasDiscount && item.discountValue > 0) {
        if (item.discountType === "value") {
          setDiscountValue(String(item.discountValue).replace(".", ","));
          setDiscountPerc("");
        } else {
          setDiscountPerc(String(item.discountValue).replace(".", ","));
          setDiscountValue("");
        }
      } else {
        setDiscountValue("");
        setDiscountPerc("");
      }
    }
  }, [visible, item]);

  if (!item) return null;

  const handleConfirm = () => {
    let finalPrice = item.product.price;
    let type: "value" | "percentage" = "value";
    let dValue = 0;

    if (hasDiscount) {
      if (discountValue) {
        dValue = parseFloat(discountValue.replace(",", "."));
        if (isNaN(dValue) || dValue < 0) {
          setErrorMessage("Insira um valor de desconto válido.");
          return;
        }
        finalPrice -= dValue;
        type = "value";
      } else if (discountPerc) {
        dValue = parseFloat(discountPerc.replace(",", "."));
        if (isNaN(dValue) || dValue < 0 || dValue > 100) {
          setErrorMessage("Insira uma porcentagem válida.");
          return;
        }
        finalPrice -= finalPrice * (dValue / 100);
        type = "percentage";
      } else {
        setErrorMessage("Insira o valor do desconto ou a porcentagem.");
        return;
      }
    }

    setErrorMessage("");

    onConfirm(item.product.id, {
      paymentMethod,
      hasDiscount,
      discountType: type,
      discountValue: dValue,
      finalPrice: Math.max(0, finalPrice),
    });

    onClose();
  };

  const handleRemove = () => {
    onRemove(item.product.id);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 items-center justify-center bg-black/50 px-4"
      >
        <View className="w-full rounded-[32px] bg-general-bg px-6 pt-6 pb-8 shadow-xl">
          {/* Cabeçalho */}
          <Text className="mb-6 text-center font-poppins-medium text-lg text-lojista-main">
            Editar Produto Selecionado
          </Text>

          {/* Forma de Pagamento */}
          <View className="mb-5 z-50">
            <Text className="mb-2 font-poppins-medium text-[15px] text-lojista-dark">
              Selecione forma de pagamento
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setIsDropdownOpen(!isDropdownOpen)}
              className="h-12 w-3/4 flex-row items-center justify-between rounded-2xl bg-[#EFEFEF] px-3"
            >
              <Text className="font-poppins-medium text-[14px] text-lojista-dark">
                {paymentMethod}
              </Text>
              <ChevronDown size={20} color={colors.dark} />
            </TouchableOpacity>

            {isDropdownOpen && (
              <View className="absolute top-[78px] z-50 w-3/4 rounded-xl bg-general-bg shadow-lg elevation-5 border border-gray-100 overflow-hidden">
                {PAYMENT_METHODS.map((method) => (
                  <TouchableOpacity
                    key={method}
                    className="border-b border-gray-100 p-3"
                    onPress={() => {
                      setPaymentMethod(method);
                      setIsDropdownOpen(false);
                    }}
                  >
                    <Text className="font-poppins-regular text-[14px] text-lojista-dark">
                      {method}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Desconto */}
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
                  className={`w-5 h-5 rounded-[4px] border ${
                    hasDiscount
                      ? "bg-lojista-main border-lojista-main"
                      : "border-lojista-main"
                  } items-center justify-center`}
                >
                  {hasDiscount && <Check size={14} color="#FFF" />}
                </View>
                <Text className="font-poppins-regular text-[15px] text-lojista-dark">
                  Sim
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setHasDiscount(false);
                  setDiscountValue("");
                  setDiscountPerc("");
                  setErrorMessage("");
                }}
                className="flex-row items-center gap-2"
              >
                <View
                  className={`w-5 h-5 rounded-[4px] border ${
                    !hasDiscount
                      ? "bg-lojista-main border-lojista-main"
                      : "border-lojista-main"
                  } items-center justify-center`}
                >
                  {!hasDiscount && <Check size={14} color="#FFF" />}
                </View>
                <Text className="font-poppins-regular text-[15px] text-lojista-dark">
                  Não
                </Text>
              </TouchableOpacity>
            </View>

            {hasDiscount && (
              <>
                <Text className="font-poppins-regular text-[12px] text-lojista-dark/70 mb-3 leading-tight">
                  Insira o valor do desconto ou a porcentagem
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
                  <Text className="font-poppins-regular text-[14px] text-lojista-dark/70 mx-1">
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

          {errorMessage ? (
            <Text className="mb-3 text-center font-poppins-medium text-[14px] text-red-500">
              {errorMessage}
            </Text>
          ) : null}

          <View className="flex-row justify-between gap-4">
            <Button appRole={role} variant="outline" onPress={onClose}>
              <Text>Cancelar</Text>
            </Button>
            <Button appRole={role} variant="default" onPress={handleConfirm}>
              <Text>Confirmar</Text>
            </Button>
          </View>

          <View className="self-center mt-3 flex-row">
            <Button appRole={role} variant="outline" onPress={handleRemove}>
              <Text>Remover Produto</Text>
            </Button>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
