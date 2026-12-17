import { ActiveShift, getItemTotal, Sale } from "@/contexts/ShiftContext";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

export type ShiftObservation = {
  observationType: string;
  note: string;
};

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

const SALES_HEADERS = [
  "Venda",
  "Horário da Venda",
  "Nome do Produto",
  "Código",
  "Artesão",
  "Forma de Pagamento",
  "Quantidade",
  "Preço Unitário (R$)",
  "Descontos (R$)",
  "Faturamento Líquido (R$)",
];

export const exportShiftToExcel = async (
  shift: ActiveShift,
  sales: Sale[],
  observation?: ShiftObservation,
) => {
  try {
    const salesRows: (string | number)[][] = [SALES_HEADERS];

    let totalUnits = 0;
    let totalGross = 0;
    let totalDiscounts = 0;
    let totalNet = 0;
    const byPayment = new Map<string, { units: number; total: number }>();

    sales.forEach((sale, saleIndex) => {
      sale.items.forEach((item) => {
        const gross = item.product.price * item.quantity;
        const net = getItemTotal(item);
        const discount = Math.max(0, gross - net);

        totalUnits += item.quantity;
        totalGross += gross;
        totalDiscounts += discount;
        totalNet += net;

        const payment = byPayment.get(item.paymentMethod) ?? {
          units: 0,
          total: 0,
        };
        payment.units += item.quantity;
        payment.total += net;
        byPayment.set(item.paymentMethod, payment);

        salesRows.push([
          saleIndex + 1,
          sale.time,
          item.product.title,
          item.product.id,
          item.product.artistName,
          item.paymentMethod,
          item.quantity,
          round2(item.product.price),
          round2(discount),
          round2(net),
        ]);
      });
    });

    salesRows.push([]);
    salesRows.push([
      "",
      "",
      "Total do Turno",
      "",
      "",
      "",
      "",
      totalUnits,
      round2(totalGross),
      round2(totalDiscounts),
      round2(totalNet),
    ]);

    const salesSheet = XLSX.utils.aoa_to_sheet(salesRows);
    salesSheet["!cols"] = [
      { wch: 8 },
      { wch: 18 },
      { wch: 32 },
      { wch: 12 },
      { wch: 22 },
      { wch: 14 },
      { wch: 20 },
      { wch: 12 },
      { wch: 20 },
      { wch: 16 },
      { wch: 26 },
    ];

    const paymentRows = Array.from(byPayment.entries()).map(
      ([method, data]) => [method, data.units, round2(data.total)],
    );

    const summaryRows: (string | number)[][] = [
      ["Relatório do Turno"],
      [],
      ["Data do Turno", shift.date],
      ["Horário de Início", shift.startTime],
      ["Quantidade de Vendas", sales.length],
      ["Total de Itens (unidades)", totalUnits],
      ["Total Bruto (R$)", round2(totalGross)],
      ["Descontos (R$)", round2(totalDiscounts)],
      ["Faturamento Líquido (R$)", round2(totalNet)],
      [],
      ["Forma de Pagamento", "Itens", "Total (R$)"],
      ...paymentRows,
    ];

    if (observation && (observation.observationType || observation.note)) {
      summaryRows.push(
        [],
        ["Observação do Fechamento"],
        ["Tipo", observation.observationType || "—"],
        ["Anotação", observation.note || "—"],
      );
    }

    const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
    summarySheet["!cols"] = [{ wch: 30 }, { wch: 40 }, { wch: 16 }];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Resumo");
    XLSX.utils.book_append_sheet(workbook, salesSheet, "Vendas");

    const wbout = XLSX.write(workbook, { type: "base64", bookType: "xlsx" });

    // Relatorio_Turno_08-12-2026_09-05.xlsx
    const safe = `${shift.date}_${shift.startTime}`.replace(/[^\w-]/g, "-");
    const uri = FileSystem.cacheDirectory + `Relatorio_Turno_${safe}.xlsx`;

    await FileSystem.writeAsStringAsync(uri, wbout, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(uri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Exportar Relatório do Turno",
      });
    }

    return true;
  } catch (error) {
    console.error("Erro ao gerar Excel do turno:", error);
    return false;
  }
};
