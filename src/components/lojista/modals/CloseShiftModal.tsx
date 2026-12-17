import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/sonner";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { useShift } from "@/contexts/ShiftContext";
import { Role } from "@/types/role.type";
import { exportShiftToExcel } from "@/utils/exportShift";
import { Check, ChevronDown } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface CloseShiftModalProps {
  visible: boolean;
  onClose: () => void;
  onFinish?: (data: {
    observationType: string;
    note: string;
  }) => void | Promise<void>;
  onPrintReport?: (data: { observationType: string; note: string }) => void;
  shiftDate?: string;
}

const OBSERVATION_TYPES = [
  "Geral",
  "Diferença de Caixa",
  "Troca ou Devolução",
  "Problema Técnico",
  "Outros",
];

const TYPE_PLACEHOLDER = "Selecionar status";

export const CloseShiftModal = ({
  visible,
  onClose,
  onFinish,
  onPrintReport,
  shiftDate,
}: CloseShiftModalProps) => {
  const role: Role = "lojista";
  const colors = roleConfig[role];
  const { shift, sales } = useShift();

  const [hasObservation, setHasObservation] = useState(false);
  const [observationType, setObservationType] = useState(TYPE_PLACEHOLDER);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [note, setNote] = useState("");

  const displayDate = shiftDate || shift?.date;

  const getPayload = () => {
    if (!hasObservation) {
      return { observationType: "", note: "" };
    }

    return {
      observationType:
        observationType === TYPE_PLACEHOLDER ? "" : observationType,
      note: note.trim(),
    };
  };

  const resetAndClose = () => {
    setHasObservation(false);
    setObservationType(TYPE_PLACEHOLDER);
    setIsDropdownOpen(false);
    setNote("");
    onClose();
  };

  const handleSelectNo = () => {
    setHasObservation(false);
    setObservationType(TYPE_PLACEHOLDER);
    setIsDropdownOpen(false);
    setNote("");
  };

  const handlePrint = async () => {
    if (!shift) {
      toast.error("Sem dados para exportar");
      return;
    }

    const observation = {
      observationType:
        observationType === TYPE_PLACEHOLDER ? "" : observationType,
      note: note.trim(),
    };

    toast.info("Gerando relatório...");

    const success = await exportShiftToExcel(shift, sales, observation);

    if (success) {
      toast.success("Relatório gerado com sucesso!");
    } else {
      toast.error("Erro ao gerar arquivo", {
        description: "Não foi possível criar o relatório em Excel.",
      });
    }
  };

  const handleFinish = async () => {
    const payload = getPayload();

    if (onFinish) {
      await onFinish(payload);
    }

    resetAndClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={resetAndClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 items-center justify-start bg-black/50 px-4 pt-12"
      >
        <View className="w-full max-h-[92%] rounded-[32px] bg-general-bg shadow-xl">
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            nestedScrollEnabled
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingTop: 24,
              paddingBottom: 32,
            }}
          >
            {/* Cabeçalho */}
            <Text className="text-center font-poppins-medium text-lg mb-5 text-lojista-main border-b border-lojista-dark/40 pb-4">
              {displayDate ? `Turno ${displayDate}` : "Fechar Turno"}
            </Text>

            {/* Seletor de se possui observação */}
            <View className="mb-3">
              <Text className="font-poppins-medium text-[15px] mb-4 text-lojista-dark">
                Deseja adicionar alguma observação?
              </Text>
              <View className="flex-row items-center gap-6 mb-2">
                <TouchableOpacity
                  onPress={() => setHasObservation(true)}
                  className="flex-row items-center gap-2"
                >
                  <View
                    className={`w-5 h-5 rounded-[4px] border ${
                      hasObservation
                        ? "bg-lojista-main border-lojista-main"
                        : "border-gray-400"
                    } items-center justify-center`}
                  >
                    {hasObservation && <Check size={14} color="#FFF" />}
                  </View>
                  <Text className="font-poppins-regular text-[15px] text-lojista-dark">
                    Sim
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSelectNo}
                  className="flex-row items-center gap-2"
                >
                  <View
                    className={`w-5 h-5 rounded-[4px] border ${
                      !hasObservation
                        ? "bg-lojista-main border-lojista-main"
                        : "border-gray-400"
                    } items-center justify-center`}
                  >
                    {!hasObservation && <Check size={14} color="#FFF" />}
                  </View>
                  <Text className="font-poppins-regular text-[15px] text-lojista-dark">
                    Não
                  </Text>
                </TouchableOpacity>
              </View>

              {hasObservation && (
                <>
                  <Text className="mt-4 mb-5 text-center font-poppins-medium text-lg text-lojista-main">
                    Adicionar Observação
                  </Text>

                  {/* Dropdown de Tipo de Observação */}
                  <View className="mb-4">
                    <Text className="mb-2 font-poppins-regular text-[15px] text-lojista-dark">
                      Selecione o tipo de observação
                    </Text>

                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="h-12 w-3/4 flex-row items-center justify-between rounded-2xl bg-[#EAEAE6] px-4"
                    >
                      <Text
                        className={`font-poppins-regular text-[15px] ${
                          observationType === TYPE_PLACEHOLDER
                            ? "text-gray-400"
                            : "text-lojista-dark"
                        }`}
                      >
                        {observationType}
                      </Text>
                      <ChevronDown size={20} color={colors.dark} />
                    </TouchableOpacity>

                    {isDropdownOpen && (
                      <View className="mt-2 w-3/4 max-h-48 rounded-xl border border-gray-200 bg-general-bg overflow-hidden">
                        <ScrollView
                          nestedScrollEnabled
                          keyboardShouldPersistTaps="handled"
                          showsVerticalScrollIndicator
                        >
                          {OBSERVATION_TYPES.map((item) => (
                            <TouchableOpacity
                              key={item}
                              className="border-b border-gray-100 p-3"
                              onPress={() => {
                                setObservationType(item);
                                setIsDropdownOpen(false);
                              }}
                            >
                              <Text className="font-poppins-regular text-[14px] text-lojista-dark">
                                {item}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      </View>
                    )}
                  </View>

                  {/* Área de Anotação */}
                  <View className="mb-6">
                    <TextInput
                      value={note}
                      onChangeText={setNote}
                      placeholder="Anotação aqui..."
                      placeholderTextColor="#9CA3AF"
                      multiline
                      numberOfLines={6}
                      textAlignVertical="top"
                      onFocus={() => setIsDropdownOpen(false)}
                      className="min-h-[140px] rounded-2xl bg-[#EAEAE6] p-4 font-poppins-regular text-[15px] text-lojista-dark"
                    />
                  </View>
                </>
              )}
            </View>

            {/* Botões de Ação */}
            <View className="mt-2 gap-3">
              <Button appRole={role} variant="default" onPress={handlePrint}>
                <Text>Imprimir Relatório de Caixa</Text>
              </Button>

              <View className="flex-row justify-between gap-4">
                <Button appRole={role} variant="outline" onPress={handleFinish}>
                  <Text>Finalizar</Text>
                </Button>

                <Button
                  appRole={role}
                  variant="outline"
                  onPress={resetAndClose}
                >
                  <Text>Cancelar</Text>
                </Button>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
