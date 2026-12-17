import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import type { Role } from "@/types/role.type";
import { TriangleAlert, X } from "lucide-react-native";
import { Modal, Pressable, TouchableOpacity, View } from "react-native";

interface CancelShiftModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  role?: Role;
}

export const CancelShiftModal = ({
  visible,
  onClose,
  onConfirm,
  role = "admin",
}: CancelShiftModalProps) => {
  const colors = roleConfig[role];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50 px-4"
        onPress={onClose}
      >
        <Pressable className="w-full max-w-sm rounded-[32px] bg-general-bg p-6 items-center shadow-lg relative">
          <TouchableOpacity
            onPress={onClose}
            className="absolute right-5 top-5 p-2"
            activeOpacity={0.7}
          >
            <X size={24} color={colors.main} strokeWidth={1.5} />
          </TouchableOpacity>

          <View className="mb-4 mt-2">
            <TriangleAlert size={56} color={colors.main} strokeWidth={1.2} />
          </View>

          <Text
            className="text-center font-poppins-semibold text-[20px] mb-3 mx-10"
            style={{ color: colors.main }}
          >
            Tem certeza que deseja{" "}
            <Text className="text-lojista-dark font-poppins-bold">
              cancelar a criação
            </Text>{" "}
            desse turno?
          </Text>

          <Text
            className="text-center font-poppins-regular text-[15px] mx-6 mb-8 leading-6 px-2"
            style={{ color: colors.main }}
          >
            Ao confirmar, esse turno será excluído.{" "}
            <Text className="font-poppins-bold">Todos</Text> os seus dados,
            incluindo vendas realizadas, serão perdidos e nenhuma alteração ao
            status dos produtos será efetuada.
          </Text>

          <View className="w-full flex-row justify-between">
            <Button
              appRole={role}
              className="bg-toaster-success"
              onPress={onClose}
              variant="default"
              size="md"
            >
              <Text>Cancelar</Text>
            </Button>

            <Button
              appRole={role}
              className="bg-toaster-error"
              variant="default"
              size="md"
              onPress={onConfirm}
            >
              <Text>Excluir Turno</Text>
            </Button>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
