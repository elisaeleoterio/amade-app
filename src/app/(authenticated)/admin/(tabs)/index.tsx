import AmadeLogo from "@/assets/logoComplete.svg";
import { RedirectCard } from "@/components/shared/redirectCard";
import { ScreenTemplate } from "@/components/templates/screen-template";
import { Text } from "@/components/ui/text";
import { roleConfig } from "@/constants/theme";
import { fetchMockProducts } from "@/mocks/productMock";
import { fetchMockShifts } from "@/mocks/shiftsMock";
import { MOCK_USER_ARTESAO_LOJISTA, UserProfile } from "@/mocks/userMock";
import { Role } from "@/types/role.type";
import { Sheet, Shield, UserPen } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, View } from "react-native";

const formatCurrency = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const currentMonth = capitalize(
  new Date().toLocaleDateString("pt-BR", { month: "long" }),
);

const StatCard = ({ title, value }: { title: string; value: string }) => (
  <View className="flex-1">
    <View className="flex-1 justify-end mb-2">
      <Text className="font-poppins-medium text-base text-admin-dark">
        {title}
      </Text>
    </View>
    <View className="justify-center rounded-3xl border border-admin-main px-4 py-4">
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        className="font-poppins-medium text-2xl text-admin-lighter"
      >
        {value}
      </Text>
    </View>
  </View>
);

export default function WelcomeScreenAdmin() {
  const role: Role = "admin";
  const colors = roleConfig[role];

  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [monthInvoicing, setMonthInvoicing] = useState(0);
  const [stockAmount, setStockAmount] = useState(0);

  useEffect(() => {
    setUser(MOCK_USER_ARTESAO_LOJISTA);

    const loadDashboard = async () => {
      try {
        setLoading(true);

        const [shifts, products] = await Promise.all([
          fetchMockShifts(),
          fetchMockProducts(),
        ]);

        const today = new Date();
        const total = shifts
          .filter((shift) => {
            const shiftDate = new Date(shift.date);
            return (
              shiftDate.getMonth() === today.getMonth() &&
              shiftDate.getFullYear() === today.getFullYear()
            );
          })
          .reduce((sum, shift) => sum + shift.totalValue, 0);

        setMonthInvoicing(total);

        setStockAmount(products.length);
      } catch (error) {
        console.error("Erro ao carregar dados do painel", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-general-bg">
        <ActivityIndicator size="large" color={colors.main} />
        <Text className="mt-4 font-poppins-regular text-admin-main">
          Buscando dados...
        </Text>
      </View>
    );
  }

  return (
    <ScreenTemplate
      navbar={{
        showBack: false,
        appRole: role,
        rightContent: (
          <View>
            <AmadeLogo color={colors.main} width={50} height={45} />
          </View>
        ),
        leftContent: (
          <Text className="font-poppins-medium text-admin-main text-lg">
            Olá, {user.name.first}!
          </Text>
        ),
      }}
      className="bg-general-bg"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <View className="px-2 mt-4">
          <View className="mb-6 flex-row items-stretch gap-3">
            <StatCard
              title={`Faturamento de ${currentMonth}`}
              value={formatCurrency(monthInvoicing)}
            />

            <StatCard
              title="Quantidade de Peças em Estoque"
              value={String(stockAmount)}
            />
          </View>

          {/* Cards de Redirecionamento */}
          <RedirectCard
            title="Gerir Associados"
            description="Analisar perfis e validar cadastros"
            icon={UserPen}
            route="/(authenticated)/admin/menageMemberScreen"
            role={role}
          />

          <RedirectCard
            title="Visualizar Turnos"
            description="Gerar planilhas com os dados de vendas e descontos."
            icon={Shield}
            route="/(authenticated)/admin/visualizeShifts"
            role={role}
          />

          <RedirectCard
            title="Visualizar Estoque"
            description="Gerar planilha com as peças disponíveis"
            icon={Sheet}
            route="/(authenticated)/admin/visualizeStock"
            role={role}
          />
        </View>
      </ScrollView>
    </ScreenTemplate>
  );
}
