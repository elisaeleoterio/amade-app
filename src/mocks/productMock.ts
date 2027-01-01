import type { PaymentMethod } from "@/types/payment.type";
import type { Status } from "@/types/status.type";
export interface Product {
  id: string;
  title: string;
  description: string;
  artistName: string;
  price: number;
  status: Status;
  paymentMethod?: PaymentMethod;
  imageUrls: string[];
}

export interface BatchProductItem {
  product: Product;
  quantity: number;
}

export let MOCK_PRODUCTS: Product[] = [
  {
    id: "COD-001",
    title: "Boneco de Fritz",
    description:
      "Boneco tradicional alemão esculpido à mão em madeira de reflorestamento, com detalhes em pintura acrílica.",
    artistName: "Maria da Silva",
    price: 700.0,
    status: "Disponível",
    paymentMethod: "PIX",
    imageUrls: [
      "https://images.unsplash.com/photo-1588058365548-9efe5acb8077?auto=format&fit=crop&q=80&w=300",
      "https://images.unsplash.com/photo-1588058365548-9efe5acb8077?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1588058365548-9efe5acb8077?auto=format&fit=crop&q=80&w=500",
    ],
  },
  {
    id: "COD-002",
    title: "Relógio de Cuco",
    description: "Relógio de cuco mecânico adaptado com marchetaria local.",
    artistName: "Maria da Silva",
    price: 1250.0,
    status: "Vendido",
    paymentMethod: "Crédito",
    imageUrls: [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzv6Tv5EOJQkx1qxAIOTDUzf6rhPQ6_CxcR2FwYj2THC6DeSx9sJ5BeAYI&s=10",
      "https://images.unsplash.com/photo-1583344658145-8c0c92bb943d?auto=format&fit=crop&q=80&w=400",
    ],
  },
  {
    id: "COD-003",
    title: "Caneca de Chopp",
    description:
      "Caneca rústica tratada com cera de abelha, ideal para decoração ou uso.",
    artistName: "José da Silva",

    price: 85.5,
    status: "Cadastrado",
    paymentMethod: "PIX",
    imageUrls: [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTg_t0kPewVq2TAfC76rO5MOZYoAo53R2M23LmPlRPH_C3Zlg4IflFyrGA-&s=10",
    ],
  },
  {
    id: "COD-004",
    title: "Caneca de Refri",
    description:
      "Caneca rústica tratada com cera de abelha, ideal para decoração ou uso.",
    artistName: "José da Silva",
    price: 85.5,
    status: "Quitado",
    paymentMethod: "Débito",
    imageUrls: [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTg_t0kPewVq2TAfC76rO5MOZYoAo53R2M23LmPlRPH_C3Zlg4IflFyrGA-&s=10",
    ],
  },
];

// SIMULAÇÃO DE GET
export const fetchMockProducts = async (): Promise<Product[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...MOCK_PRODUCTS]); // O spread [...] cria uma nova referência, forçando a re-renderização
    }, 0);
  });
};

// SIMULA CRIAÇÃO DE UM LOTE
export const createMockBatch = async (
  batchItems: BatchProductItem[],
): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const generatedProducts: Product[] = [];
      const baseId = Math.floor(Math.random() * 10000);
      let currentIdOffset = 0;

      for (const item of batchItems) {
        for (let i = 0; i < item.quantity; i++) {
          generatedProducts.push({
            ...item.product,
            id: `COD-${(baseId + currentIdOffset).toString().padStart(4, "0")}`,
          });
          currentIdOffset++;
        }
      }

      MOCK_PRODUCTS = [...generatedProducts, ...MOCK_PRODUCTS];
      resolve();
    }, 1000);
  });
};

// SIMULAÇÃO DE POST
export const createMockProduct = async (newProduct: Product): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      MOCK_PRODUCTS = [newProduct, ...MOCK_PRODUCTS];
      resolve();
    }, 800);
  });
};

// SIMULAÇÃO DE PUT
export const updateMockProduct = async (
  updatedProduct: Product,
): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      MOCK_PRODUCTS = MOCK_PRODUCTS.map((p) =>
        p.id === updatedProduct.id ? updatedProduct : p,
      );
      resolve();
    }, 800);
  });
};

// SIMULAÇÃO DE DELETE
export const deleteMockProduct = async (id: string): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      MOCK_PRODUCTS = MOCK_PRODUCTS.filter((p) => p.id !== id);
      resolve();
    }, 800);
  });
};
