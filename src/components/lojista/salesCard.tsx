import { Text } from "@/components/ui/text";
import { TouchableOpacity, View } from "react-native";

interface SaleCardProps {
  time: string;
  total: number;
  onPress: () => void;
}

export const SaleCard = ({ time, total, onPress }: SaleCardProps) => {
  const formattedTotal = `R$ ${total.toFixed(2).replace(".", ",")}`;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      className="bg-lojista-surface p-4 rounded-2xl mb-3"
      onPress={onPress}
    >
      <View>
        <Text className="font-poppins-regular text-lojista-dark text-lg">
          Venda realizada às {time}
        </Text>
        <View className="h-[1px] w-full bg-lojista-dark/30 my-2" />
        <Text className="font-poppins-light text-gray-950 mt-1 text-xl">
          {formattedTotal}
        </Text>
      </View>
    </TouchableOpacity>
  );
};
