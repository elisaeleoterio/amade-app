import { Product } from "@/mocks/productMock";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

// chave do arquivo
const SHIFT_STORAGE_KEY = "@amade_current_shift";

export const MIN_ITEM_QUANTITY = 1;
export const MAX_ITEM_QUANTITY = 999;

export const clampQuantity = (value: number) => {
  if (!Number.isFinite(value)) return MIN_ITEM_QUANTITY;
  return Math.min(
    Math.max(Math.floor(value), MIN_ITEM_QUANTITY),
    MAX_ITEM_QUANTITY,
  );
};

export type CartItem = {
  product: Product;
  paymentMethod: string;
  hasDiscount: boolean;
  discountType: "percentage" | "value";
  discountValue: number;
  finalPrice: number;
  quantity: number;
};

export const getItemTotal = (item: CartItem) => item.finalPrice * item.quantity;

const withQuantity = (item: CartItem): CartItem => ({
  ...item,
  quantity: clampQuantity(item.quantity),
});

export type Sale = {
  id: string;
  time: string;
  items: CartItem[];
  total: number;
};

export type ActiveShift = {
  date: string;
  startTime: string;
};

interface ShiftContextData {
  isShiftActive: boolean;
  shift: ActiveShift | null;
  startShift: (date: string, time: string) => void;
  closeShift: () => void;
  cancelShift: () => Promise<void>;
  sales: Sale[];
  addSaleToShift: (sale: Sale) => void;
  currentCart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateCartItem: (productId: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  cartTotal: number;
}

const ShiftContext = createContext<ShiftContextData>({} as ShiftContextData);

export const ShiftProvider = ({ children }: { children: React.ReactNode }) => {
  const [isShiftActive, setIsShiftActive] = useState(false);
  const [shift, setShift] = useState<ActiveShift | null>(null);
  const [sales, setSales] = useState<Sale[]>([]);
  const [currentCart, setCurrentCart] = useState<CartItem[]>([]);

  const [isHydrated, setIsHydrated] = useState(false);

  // Lê dados ao abrir o app
  useEffect(() => {
    const loadSavedShift = async () => {
      try {
        const storedData = await AsyncStorage.getItem(SHIFT_STORAGE_KEY);
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          setIsShiftActive(parsedData.isShiftActive || false);
          setShift(parsedData.shift || null);
          setSales(
            (parsedData.sales || []).map((sale: Sale) => ({
              ...sale,
              items: (sale.items || []).map(withQuantity),
            })),
          );
          setCurrentCart((parsedData.currentCart || []).map(withQuantity));
        }
      } catch (error) {
        console.error("Erro ao carregar turno do disco:", error);
      } finally {
        setIsHydrated(true);
      }
    };

    loadSavedShift();
  }, []);

  // Salva dados ao alterar
  useEffect(() => {
    if (!isHydrated) return;

    const saveShiftData = async () => {
      try {
        const dataToSave = JSON.stringify({
          isShiftActive,
          shift,
          sales,
          currentCart,
        });
        await AsyncStorage.setItem(SHIFT_STORAGE_KEY, dataToSave);
      } catch (error) {
        console.error("Erro ao salvar turno no disco:", error);
      }
    };

    saveShiftData();
  }, [isShiftActive, shift, sales, currentCart, isHydrated]);

  const startShift = (date: string, time: string) => {
    setShift({ date, startTime: time });
    setIsShiftActive(true);
  };

  const closeShift = () => {
    setIsShiftActive(false);
    setShift(null);
    setSales([]);
    setCurrentCart([]);
    AsyncStorage.removeItem(SHIFT_STORAGE_KEY);
  };

  const cancelShift = async () => {
    setIsShiftActive(false);
    setShift(null);
    setSales([]);
    setCurrentCart([]);

    try {
      await AsyncStorage.removeItem(SHIFT_STORAGE_KEY);
    } catch (error) {
      console.error("Erro ao limpar dados do turno cancelado:", error);
    }
  };

  const addToCart = (item: CartItem) =>
    setCurrentCart((prev) => [...prev, withQuantity(item)]);

  const removeFromCart = (id: string) =>
    setCurrentCart((prev) => prev.filter((item) => item.product.id !== id));

  const updateCartItem = (id: string, updates: Partial<CartItem>) => {
    setCurrentCart((prev) =>
      prev.map((item) =>
        item.product.id === id
          ? {
              ...item,
              ...updates,
              quantity: clampQuantity(updates.quantity ?? item.quantity),
            }
          : item,
      ),
    );
  };

  const clearCart = () => setCurrentCart([]);

  const addSaleToShift = (sale: Sale) => setSales((prev) => [...prev, sale]);

  const cartTotal = currentCart.reduce(
    (sum, item) => sum + getItemTotal(item),
    0,
  );

  if (!isHydrated) {
    return null;
  }

  return (
    <ShiftContext.Provider
      value={{
        isShiftActive,
        shift,
        startShift,
        closeShift,
        cancelShift,
        sales,
        addSaleToShift,
        currentCart,
        addToCart,
        removeFromCart,
        updateCartItem,
        clearCart,
        cartTotal,
      }}
    >
      {children}
    </ShiftContext.Provider>
  );
};

export const useShift = () => useContext(ShiftContext);
