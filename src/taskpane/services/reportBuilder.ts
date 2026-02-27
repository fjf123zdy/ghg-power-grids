/* global Excel */

import { SheetName } from "../models/types";
import { applyStyle } from "./excelService";

export async function formatReport(): Promise<void> {
  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getItem(SheetName.ResultSummary);

    sheet.getRange("A1:B1").format.font.size = 16;
    sheet.getRange("A1:B1").format.font.bold = true;

    const usedRange = sheet.getUsedRange();
    usedRange.load("rowCount");
    await context.sync();

    const lastRow = usedRange.rowCount;
    applyStyle(sheet, `A2:B${lastRow}`, { borders: true });

    const bCol = sheet.getRange(`B3:B${lastRow}`);
    bCol.load("numberFormat");
    await context.sync();

    bCol.numberFormat = bCol.numberFormat;

    sheet.activate();
    await context.sync();
  });
}

export async function readSummaryValues(): Promise<{
  directTotal: number;
  indirectTotal: number;
  grandTotal: number;
  transmissionLoss: number;
} | null> {
  let result: {
    directTotal: number;
    indirectTotal: number;
    grandTotal: number;
    transmissionLoss: number;
  } | null = null;

  await Excel.run(async (context) => {
    const sheets = context.workbook.worksheets;
    sheets.load("items/name");
    await context.sync();

    const summarySheet = sheets.items.find((s) => s.name === SheetName.ResultSummary);
    if (!summarySheet) return;

    const range = summarySheet.getRange("B3:B15");
    range.load("values");
    await context.sync();

    const vals = range.values.map((r) => (typeof r[0] === "number" ? r[0] : 0));

    result = {
      directTotal: 0,
      indirectTotal: 0,
      grandTotal: 0,
      transmissionLoss: 0,
    };

    for (let i = 0; i < vals.length; i++) {
      const v = vals[i];
      if (v > 0) {
        if (i <= 3) result.directTotal = v;
        if (i >= 4 && i <= 6) result.indirectTotal = v;
        if (i >= 7 && i <= 8) result.grandTotal = v;
        if (i >= 9) result.transmissionLoss = v;
      }
    }
  });

  return result;
}

export async function navigateToSheet(sheetName: SheetName): Promise<void> {
  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getItem(sheetName);
    sheet.activate();
    await context.sync();
  });
}
