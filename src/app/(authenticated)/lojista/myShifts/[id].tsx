import { ProductCard } from "@/components/shared/productCard";
import { ScreenTemplate } from "@/components/templates/screen-template";
import { toast } from "@/components/ui/sonner";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { CartItem, getItemTotal, Sale } from "@/contexts/ShiftContext";
import { fetchMockProducts } from "@/mocks/productMock";
import { Role } from "@/types/role.type";
import { exportShiftToExcel } from "@/utils/exportShift";
import { useLocalSearchParams } from "expo-router";
import { Printer } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    TouchableOpacity,
    View,
} from "react-native";

const ALL_FILTER = "Todos";
const PAYMENT_FILTERS = [ALL_FILTER, "Crédito", "Dinheiro", "Débito", "PIX"];

type ShiftDetail = {
  date: string;
  startTime: string;
  sales: Sale[];
};

const MOCK_PAYMENTS = ["Dinheiro", "Crédito", "Débito", "PIX"];

const loadShiftDetail = async (id: string): Promise<ShiftDetail> => {
  const products = await fetchMockProducts();

  const items: CartItem[] = products.slice(0, 8).map((product, index) => ({
    product,
    paymentMethod: MOCK_PAYMENTS[index % MOCK_PAYMENTS.length],
    hasDiscount: false,
    discountType: "value",
    discountValue: 0,
    finalPrice: product.price,
    quantity: 1,
  }));

  return {
    date: "22/06/2026",
    startTime: "09:00",
    sales: [
      {
        id: `${id}-1`,
        time: "09:30",
        items,
        total: items.reduce((sum, item) => sum + getItemTotal(item), 0),
      },
    ],
  };
};

const FilterChip = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.7}
    onPress={onPress}
    className={`rounded-full border border-lojista-main px-4 py-1 ${
      selected ? "bg-lojista-main" : "bg-transparent"
    }`}
  >
    <Text
      className={`font-poppins-medium text-[14px] ${
        selected ? "text-white" : "text-lojista-main"
      }`}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

export default function ShiftSalesScreen() {
  const role: Role = "lojista";
  const colors = roleConfig[role];
  const { id } = useLocalSearchParams<{ id: string }>();

  const [detail, setDetail] = useState<ShiftDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(ALL_FILTER);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setDetail(await loadShiftDetail(String(id)));
      } catch (error) {
        console.error("Erro ao buscar vendas do turno", error);
        toast.error("Não foi possível carregar as vendas do turno.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const soldItems = useMemo(
    () => detail?.sales.flatMap((sale) => sale.items) ?? [],
    [detail],
  );

  const filteredItems = useMemo(
    () =>
      filter === ALL_FILTER
        ? soldItems
        : soldItems.filter((item) => item.paymentMethod === filter),
    [soldItems, filter],
  );

  const handlePrint = async () => {
    if (!detail || isExporting) {
      toast.error("Sem dados para exportar");
      return;
    }

    setIsExporting(true);
    toast.info("Gerando relatório...");

    const success = await exportShiftToExcel(
      { date: detail.date, startTime: detail.startTime },
      detail.sales,
    );

    setIsExporting(false);

    if (success) {
      toast.success("Relatório gerado com sucesso!");
    } else {
      toast.error("Erro ao gerar arquivo");
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-general-bg">
        <ActivityIndicator size="large" color={colors.main} />
        <Text className="mt-4 font-poppins-regular text-lojista-main">
          Buscando dados...
        </Text>
      </View>
    );
  }

  return (
    <ScreenTemplate
      navbar={{
        appRole: role,
        title: `Turno ${detail?.date ?? ""}`,
        showBack: true,
      }}
      isStatic
      className="bg-general-bg"
      contentClassName="flex-1"
    >
      <View className="flex-1 pt-2">
        {/* Título + imprimir */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="font-poppins-regular text-xl text-lojista-main">
              Produtos Vendidos
            </Text>
            <Text className="mt-1 font-poppins-regular text-[13px] text-lojista-main">
              Filtre por forma de pagamento
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handlePrint}
            disabled={isExporting}
            className={`p-2 ${isExporting ? "opacity-40" : ""}`}
          >
            <Printer size={30} color={colors.main} strokeWidth={1.5} />
          </TouchableOpacity>
        </View>

        {/* Filtros por forma de pagamento */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ gap: 8 }}
          className="mt-3"
        >
          {PAYMENT_FILTERS.map((option) => (
            <FilterChip
              key={option}
              label={option}
              selected={filter === option}
              onPress={() => setFilter(option)}
            />
          ))}
        </ScrollView>

        <View className="mt-4 border-b border-lojista-surface" />

        {/* Produtos vendidos */}
        <FlatList
          data={filteredItems}
          keyExtractor={(item, index) => `${item.product.id}-${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 24, gap: 16 }}
          ListEmptyComponent={
            <View className="items-center pt-10">
              <Text className="text-center font-poppins-regular text-[15px] leading-snug text-lojista-dark/50">
                {filter === ALL_FILTER
                  ? "Nenhum produto vendido\nneste turno."
                  : `Nenhum produto vendido\nno ${filter}.`}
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
            />
          )}
        />
      </View>
    </ScreenTemplate>
  );
}
