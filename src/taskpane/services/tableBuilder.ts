/* global Excel */

import { BasicInfo, SheetName } from "../models/types";
import { FUEL_PARAMS } from "../models/defaultParams";
import { GWP_SF6, DEFAULT_GRID_EMISSION_FACTOR, DEFAULT_HEAT_EMISSION_FACTOR } from "../utils/constants";
import { NUMBER_FORMATS } from "../utils/formatting";
import {
  ensureWorksheet,
  writeRow,
  writeCell,
  writeCellFormula,
  setColumnWidths,
  applyHeaderStyle,
  applyTitleStyle,
  applyStyle,
  addDataValidationList,
  mergeCells,
  greyOutUnusedArea,
} from "./excelService";
import {
  fuelCombustionFormula,
  fuelEmissionFactorFormula,
  sf6OperationFormula,
  sf6MaintenanceFormula,
  sf6RetirementFormula,
  electricityEmissionFormula,
  heatEmissionFormula,
  transmissionLossFormula,
  sumFormula,
  sf6SummaryFormulas,
  resultSummaryFormulas,
} from "./formulaEngine";

const DATA_START_ROW = 3;
const MAX_DATA_ROWS = 51;
const TOTAL_ROW = DATA_START_ROW + MAX_DATA_ROWS - 1;

export async function buildAllSheets(info: BasicInfo): Promise<void> {
  await Excel.run(async (context) => {
    await buildCoverSheet(context, info);

    if (info.enabledSources.fuelCombustion) {
      await buildFuelCombustionSheet(context);
    }

    if (info.enabledSources.sf6Emission) {
      await buildSF6OperationSheet(context);
      await buildSF6MaintenanceSheet(context);
      await buildSF6RetirementSheet(context);
      await buildSF6SummarySheet(context);
    }

    if (info.enabledSources.purchasedElectricity) {
      await buildElectricitySheet(context, info);
    }

    if (info.enabledSources.purchasedHeat) {
      await buildHeatSheet(context, info);
    }

    if (info.enabledSources.transmissionLoss) {
      await buildTransmissionLossSheet(context, info);
    }

    await buildResultSummarySheet(context);

    const coverSheet = context.workbook.worksheets.getItem(SheetName.Cover);
    coverSheet.activate();

    await context.sync();
  });
}

async function buildCoverSheet(
  context: Excel.RequestContext,
  info: BasicInfo
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.Cover);

  mergeCells(sheet, "A1:F1");
  writeCell(sheet, "A1", "电网企业温室气体排放核算报告");
  applyTitleStyle(sheet, "A1:F1");
  applyStyle(sheet, "A1", { fontSize: 18 });

  writeCell(sheet, "A3", "企业名称：");
  writeCell(sheet, "B3", info.companyName);
  writeCell(sheet, "A4", "核算年度：");
  writeCell(sheet, "B4", info.accountingYear);
  writeCell(sheet, "A5", "电网排放因子：");
  writeCell(sheet, "B5", info.gridEmissionFactor);
  writeCell(sheet, "C5", "tCO₂/MWh");
  writeCell(sheet, "A6", "热力排放因子：");
  writeCell(sheet, "B6", info.heatEmissionFactor);
  writeCell(sheet, "C6", "tCO₂/GJ");
  writeCell(sheet, "A8", "编制日期：");
  writeCell(sheet, "B8", new Date().toLocaleDateString("zh-CN"));
  writeCell(sheet, "A9", "依据标准：");
  writeCell(sheet, "B9", "DL/T 2726 — 2023");

  applyStyle(sheet, "A3:A9", { bold: true });
  setColumnWidths(sheet, [
    { col: "A", width: 130 },
    { col: "B", width: 200 },
    { col: "C", width: 100 },
  ]);

  greyOutUnusedArea(sheet, "F", 9);

  await context.sync();
}

async function buildFuelCombustionSheet(
  context: Excel.RequestContext
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.FuelCombustion);

  mergeCells(sheet, "A1:H1");
  writeCell(sheet, "A1", "表 B.1 燃料燃烧引起的排放量");
  applyTitleStyle(sheet, "A1:H1");

  const headers = [
    "序号",
    "燃料品种",
    "消耗量\n(t 或 10⁴Nm³)",
    "低位发热量\n(GJ/t 或 GJ/10⁴Nm³)",
    "单位热值含碳量\n(tC/GJ)",
    "碳氧化率\n(%)",
    "排放因子\n(tCO₂/t 或 tCO₂/10⁴Nm³)",
    "CO₂排放量\n(tCO₂)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:H2");

  const fuelNames = FUEL_PARAMS.map((f) => f.name);
  addDataValidationList(sheet, `B${DATA_START_ROW}:B${TOTAL_ROW - 1}`, fuelNames);

  for (let r = DATA_START_ROW; r < TOTAL_ROW; r++) {
    writeCell(sheet, `A${r}`, r - DATA_START_ROW + 1);
    writeCellFormula(sheet, `G${r}`, fuelEmissionFactorFormula(r));
    writeCellFormula(sheet, `H${r}`, fuelCombustionFormula(r));
  }

  writeCell(sheet, `A${TOTAL_ROW}`, "合计");
  mergeCells(sheet, `A${TOTAL_ROW}:G${TOTAL_ROW}`);
  writeCellFormula(sheet, `H${TOTAL_ROW}`, sumFormula("H", DATA_START_ROW, TOTAL_ROW - 1));
  applyStyle(sheet, `A${TOTAL_ROW}:H${TOTAL_ROW}`, { bold: true, borders: true });

  applyStyle(sheet, `A${DATA_START_ROW}:H${TOTAL_ROW}`, { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 50 },
    { col: "B", width: 100 },
    { col: "C", width: 100 },
    { col: "D", width: 120 },
    { col: "E", width: 120 },
    { col: "F", width: 80 },
    { col: "G", width: 130 },
    { col: "H", width: 120 },
  ]);

  applyColumnFormats(sheet, [
    { col: "C", format: NUMBER_FORMATS.fuelConsumption },
    { col: "D", format: NUMBER_FORMATS.fuelNCV },
    { col: "E", format: NUMBER_FORMATS.fuelCarbonPerHeat },
    { col: "F", format: NUMBER_FORMATS.percentage },
    { col: "G", format: NUMBER_FORMATS.emissionFactor },
    { col: "H", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "H", TOTAL_ROW);

  await context.sync();
}

async function buildSF6OperationSheet(
  context: Excel.RequestContext
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.SF6Operation);

  mergeCells(sheet, "A1:F1");
  writeCell(sheet, "A1", "表 B.2 气体绝缘设备运行过程泄漏排放量");
  applyTitleStyle(sheet, "A1:F1");

  const headers = [
    "序号",
    "运行设备名称",
    "运行设备编号",
    "补入的绝缘气体量\n(kg)",
    "六氟化硫全球变暖潜势",
    "CO₂排放当量\n(tCO₂e)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:F2");

  for (let r = DATA_START_ROW; r < TOTAL_ROW; r++) {
    writeCell(sheet, `A${r}`, r - DATA_START_ROW + 1);
    writeCell(sheet, `E${r}`, GWP_SF6);
    writeCellFormula(sheet, `F${r}`, sf6OperationFormula(r));
  }

  writeCell(sheet, `A${TOTAL_ROW}`, "合计");
  mergeCells(sheet, `A${TOTAL_ROW}:E${TOTAL_ROW}`);
  writeCellFormula(sheet, `F${TOTAL_ROW}`, sumFormula("F", DATA_START_ROW, TOTAL_ROW - 1));
  applyStyle(sheet, `A${TOTAL_ROW}:F${TOTAL_ROW}`, { bold: true, borders: true });

  applyStyle(sheet, `A${DATA_START_ROW}:F${TOTAL_ROW}`, { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 50 },
    { col: "B", width: 160 },
    { col: "C", width: 160 },
    { col: "D", width: 140 },
    { col: "E", width: 140 },
    { col: "F", width: 130 },
  ]);

  applyColumnFormats(sheet, [
    { col: "D", format: NUMBER_FORMATS.gasAmount },
    { col: "F", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "F", TOTAL_ROW);

  await context.sync();
}

async function buildSF6MaintenanceSheet(
  context: Excel.RequestContext
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.SF6Maintenance);

  mergeCells(sheet, "A1:G1");
  writeCell(sheet, "A1", "表 B.3 气体绝缘设备检修过程排放量");
  applyTitleStyle(sheet, "A1:G1");

  const headers = [
    "序号",
    "检修设备名称",
    "设备编号",
    "绝缘气体容量\n(kg)",
    "绝缘气体实际回收量\n(kg)",
    "六氟化硫全球变暖潜势",
    "CO₂排放当量\n(tCO₂e)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:G2");

  for (let r = DATA_START_ROW; r < TOTAL_ROW; r++) {
    writeCell(sheet, `A${r}`, r - DATA_START_ROW + 1);
    writeCell(sheet, `F${r}`, GWP_SF6);
    writeCellFormula(sheet, `G${r}`, sf6MaintenanceFormula(r));
  }

  writeCell(sheet, `A${TOTAL_ROW}`, "合计");
  mergeCells(sheet, `A${TOTAL_ROW}:F${TOTAL_ROW}`);
  writeCellFormula(sheet, `G${TOTAL_ROW}`, sumFormula("G", DATA_START_ROW, TOTAL_ROW - 1));
  applyStyle(sheet, `A${TOTAL_ROW}:G${TOTAL_ROW}`, { bold: true, borders: true });

  applyStyle(sheet, `A${DATA_START_ROW}:G${TOTAL_ROW}`, { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 50 },
    { col: "B", width: 160 },
    { col: "C", width: 120 },
    { col: "D", width: 120 },
    { col: "E", width: 140 },
    { col: "F", width: 140 },
    { col: "G", width: 130 },
  ]);

  applyColumnFormats(sheet, [
    { col: "D", format: NUMBER_FORMATS.gasAmount },
    { col: "E", format: NUMBER_FORMATS.gasAmount },
    { col: "G", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "G", TOTAL_ROW);

  await context.sync();
}

async function buildSF6RetirementSheet(
  context: Excel.RequestContext
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.SF6Retirement);

  mergeCells(sheet, "A1:G1");
  writeCell(sheet, "A1", "表 B.4 气体绝缘设备退役排放量");
  applyTitleStyle(sheet, "A1:G1");

  const headers = [
    "序号",
    "退役设备名称",
    "设备编号",
    "绝缘气体容量\n(kg)",
    "绝缘气体实际回收量\n(kg)",
    "六氟化硫全球变暖潜势",
    "CO₂排放当量\n(tCO₂e)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:G2");

  for (let r = DATA_START_ROW; r < TOTAL_ROW; r++) {
    writeCell(sheet, `A${r}`, r - DATA_START_ROW + 1);
    writeCell(sheet, `F${r}`, GWP_SF6);
    writeCellFormula(sheet, `G${r}`, sf6RetirementFormula(r));
  }

  writeCell(sheet, `A${TOTAL_ROW}`, "合计");
  mergeCells(sheet, `A${TOTAL_ROW}:F${TOTAL_ROW}`);
  writeCellFormula(sheet, `G${TOTAL_ROW}`, sumFormula("G", DATA_START_ROW, TOTAL_ROW - 1));
  applyStyle(sheet, `A${TOTAL_ROW}:G${TOTAL_ROW}`, { bold: true, borders: true });

  applyStyle(sheet, `A${DATA_START_ROW}:G${TOTAL_ROW}`, { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 50 },
    { col: "B", width: 160 },
    { col: "C", width: 120 },
    { col: "D", width: 120 },
    { col: "E", width: 140 },
    { col: "F", width: 140 },
    { col: "G", width: 130 },
  ]);

  applyColumnFormats(sheet, [
    { col: "D", format: NUMBER_FORMATS.gasAmount },
    { col: "E", format: NUMBER_FORMATS.gasAmount },
    { col: "G", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "G", TOTAL_ROW);

  await context.sync();
}

async function buildSF6SummarySheet(
  context: Excel.RequestContext
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.SF6Summary);

  mergeCells(sheet, "A1:B1");
  writeCell(sheet, "A1", "表 B.5 六氟化硫逸散排放量");
  applyTitleStyle(sheet, "A1:B1");

  writeRow(sheet, 2, "A", ["六氟化硫逸散排放明细", "CO₂排放当量(tCO₂e)"]);
  applyHeaderStyle(sheet, "A2:B2");

  const formulas = sf6SummaryFormulas();
  let row = 3;
  for (const item of formulas) {
    writeCell(sheet, `A${row}`, item.label);
    writeCellFormula(sheet, `B${row}`, item.formula);
    row++;
  }

  writeCell(sheet, `A${row}`, "合计");
  writeCellFormula(sheet, `B${row}`, `=SUM(B3:B${row - 1})`);
  applyStyle(sheet, `A${row}:B${row}`, { bold: true });

  applyStyle(sheet, "A2:B6", { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 200 },
    { col: "B", width: 160 },
  ]);

  applyColumnFormats(sheet, [{ col: "B", format: NUMBER_FORMATS.co2Emission }]);

  greyOutUnusedArea(sheet, "B", 6);

  await context.sync();
}

async function buildElectricitySheet(
  context: Excel.RequestContext,
  info: BasicInfo
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.Electricity);

  mergeCells(sheet, "A1:D1");
  writeCell(sheet, "A1", "表 B.6 购入使用电力产生的排放量");
  applyTitleStyle(sheet, "A1:D1");

  const headers = [
    "购入使用电量\n(MWh)",
    "购入使用的绿电电量\n(MWh)",
    "电网排放因子\n(tCO₂/MWh)",
    "CO₂排放当量\n(tCO₂)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:D2");

  writeRow(sheet, 3, "A", [null, 0, info.gridEmissionFactor, null]);
  writeCellFormula(sheet, "D3", electricityEmissionFormula(3));

  writeCell(sheet, "A4", "合计");
  mergeCells(sheet, "A4:C4");
  writeCellFormula(sheet, "D4", "=D3");
  applyStyle(sheet, "A4:D4", { bold: true });

  applyStyle(sheet, "A2:D4", { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 140 },
    { col: "B", width: 160 },
    { col: "C", width: 140 },
    { col: "D", width: 140 },
  ]);

  applyColumnFormats(sheet, [
    { col: "A", format: NUMBER_FORMATS.electricityAmount },
    { col: "B", format: NUMBER_FORMATS.electricityAmount },
    { col: "C", format: NUMBER_FORMATS.emissionFactor },
    { col: "D", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "D", 4);

  await context.sync();
}

async function buildHeatSheet(
  context: Excel.RequestContext,
  info: BasicInfo
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.Heat);

  mergeCells(sheet, "A1:C1");
  writeCell(sheet, "A1", "表 B.7 购入使用热力产生的排放量");
  applyTitleStyle(sheet, "A1:C1");

  const headers = [
    "购入使用热力的热量\n(GJ)",
    "热力供应排放因子\n(tCO₂/GJ)",
    "CO₂排放当量\n(tCO₂)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:C2");

  writeRow(sheet, 3, "A", [null, info.heatEmissionFactor, null]);
  writeCellFormula(sheet, "C3", heatEmissionFormula(3));

  writeCell(sheet, "A4", "合计");
  mergeCells(sheet, "A4:B4");
  writeCellFormula(sheet, "C4", "=C3");
  applyStyle(sheet, "A4:C4", { bold: true });

  applyStyle(sheet, "A2:C4", { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 160 },
    { col: "B", width: 160 },
    { col: "C", width: 140 },
  ]);

  applyColumnFormats(sheet, [
    { col: "A", format: NUMBER_FORMATS.heatAmount },
    { col: "B", format: NUMBER_FORMATS.emissionFactor },
    { col: "C", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "C", 4);

  await context.sync();
}

async function buildTransmissionLossSheet(
  context: Excel.RequestContext,
  info: BasicInfo
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.TransmissionLoss);

  mergeCells(sheet, "A1:D1");
  writeCell(sheet, "A1", "表 B.8 输配电损失引起的排放量");
  applyTitleStyle(sheet, "A1:D1");

  const headers = [
    "供电量\n(MWh)",
    "售电量\n(MWh)",
    "电网排放因子\n(tCO₂/MWh)",
    "CO₂排放当量\n(tCO₂)",
  ];
  writeRow(sheet, 2, "A", headers);
  applyHeaderStyle(sheet, "A2:D2");

  writeRow(sheet, 3, "A", [null, null, info.gridEmissionFactor, null]);
  writeCellFormula(sheet, "D3", transmissionLossFormula(3));

  writeCell(sheet, "A4", "合计");
  mergeCells(sheet, "A4:C4");
  writeCellFormula(sheet, "D4", "=D3");
  applyStyle(sheet, "A4:D4", { bold: true });

  applyStyle(sheet, "A2:D4", { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 140 },
    { col: "B", width: 140 },
    { col: "C", width: 140 },
    { col: "D", width: 140 },
  ]);

  applyColumnFormats(sheet, [
    { col: "A", format: NUMBER_FORMATS.integer },
    { col: "B", format: NUMBER_FORMATS.integer },
    { col: "C", format: NUMBER_FORMATS.emissionFactor },
    { col: "D", format: NUMBER_FORMATS.co2Emission },
  ]);

  greyOutUnusedArea(sheet, "D", 4);

  await context.sync();
}

async function buildResultSummarySheet(
  context: Excel.RequestContext
): Promise<void> {
  const sheet = await ensureWorksheet(context, SheetName.ResultSummary);

  mergeCells(sheet, "A1:B1");
  writeCell(sheet, "A1", "表 B.9 电网企业温室气体排放核算结果");
  applyTitleStyle(sheet, "A1:B1");

  writeRow(sheet, 2, "A", ["温室气体排放明细", "CO₂排放当量(tCO₂e)"]);
  applyHeaderStyle(sheet, "A2:B2");

  writeCell(sheet, "A3", "直接排放");
  applyStyle(sheet, "A3:B3", { bold: true, fill: "#D9E2F3" });

  const items = resultSummaryFormulas();
  let row = 4;
  for (const item of items) {
    if (item.label === "间接排放合计") {
      row++;
    }
    if (item.label === "购入使用电力排放量") {
      writeCell(sheet, `A${row}`, "间接排放");
      applyStyle(sheet, `A${row}:B${row}`, { bold: true, fill: "#D9E2F3" });
      row++;
    }
    writeCell(sheet, `A${row}`, item.label);
    writeCellFormula(sheet, `B${row}`, item.formula);

    if (item.isSubtotal) {
      applyStyle(sheet, `A${row}:B${row}`, { bold: true, fill: "#E2EFDA" });
    }
    if (item.isSeparate) {
      applyStyle(sheet, `A${row}:B${row}`, { bold: true, fill: "#FCE4D6" });
    }
    row++;
  }

  applyStyle(sheet, `A2:B${row - 1}`, { borders: true });

  setColumnWidths(sheet, [
    { col: "A", width: 250 },
    { col: "B", width: 180 },
  ]);

  applyColumnFormats(sheet, [{ col: "B", format: NUMBER_FORMATS.co2Emission }]);

  greyOutUnusedArea(sheet, "B", row - 1);

  await context.sync();
}

function applyColumnFormats(
  sheet: Excel.Worksheet,
  cols: { col: string; format: string }[]
): void {
  for (const c of cols) {
    const range = sheet.getRange(`${c.col}${DATA_START_ROW}:${c.col}${TOTAL_ROW}`);
    const formats = [];
    for (let i = DATA_START_ROW; i <= TOTAL_ROW; i++) {
      formats.push([c.format]);
    }
    range.numberFormat = formats;
  }
}

async function findNextEmptyRow(
  context: Excel.RequestContext,
  sheet: Excel.Worksheet,
  checkCol: string,
  startRow: number,
  maxRow: number
): Promise<number> {
  const range = sheet.getRange(`${checkCol}${startRow}:${checkCol}${maxRow}`);
  range.load("values");
  await context.sync();

  for (let i = 0; i < range.values.length; i++) {
    const val = range.values[i][0];
    if (val === null || val === undefined || val === "") {
      return startRow + i;
    }
  }
  return -1;
}

export async function addFuelRow(
  _fuelName: string,
  consumption: number
): Promise<void> {
  const fuelParam = FUEL_PARAMS.find((f) => f.name === _fuelName);
  if (!fuelParam) return;

  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getItem(SheetName.FuelCombustion);
    const targetRow = await findNextEmptyRow(context, sheet, "B", DATA_START_ROW, TOTAL_ROW - 1);
    if (targetRow < 0) throw new Error("数据行已满，无法继续添加");

    writeRow(sheet, targetRow, "A", [
      targetRow - DATA_START_ROW + 1,
      fuelParam.name,
      consumption,
      fuelParam.ncv,
      fuelParam.carbonContent,
      fuelParam.oxidationRate,
      null,
      null,
    ]);
    writeCellFormula(sheet, `G${targetRow}`, fuelEmissionFactorFormula(targetRow));
    writeCellFormula(sheet, `H${targetRow}`, fuelCombustionFormula(targetRow));

    await context.sync();
  });
}

export async function addSF6OperationRow(
  deviceName: string,
  deviceCode: string,
  refillAmount: number
): Promise<void> {
  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getItem(SheetName.SF6Operation);
    const targetRow = await findNextEmptyRow(context, sheet, "B", DATA_START_ROW, TOTAL_ROW - 1);
    if (targetRow < 0) throw new Error("数据行已满，无法继续添加");

    writeRow(sheet, targetRow, "A", [
      targetRow - DATA_START_ROW + 1,
      deviceName,
      deviceCode,
      refillAmount,
      GWP_SF6,
      null,
    ]);
    writeCellFormula(sheet, `F${targetRow}`, sf6OperationFormula(targetRow));

    await context.sync();
  });
}

export async function addSF6MaintenanceRow(
  sheetName: SheetName.SF6Maintenance | SheetName.SF6Retirement,
  deviceName: string,
  deviceCode: string,
  capacity: number,
  recovered: number
): Promise<void> {
  await Excel.run(async (context) => {
    const sheet = context.workbook.worksheets.getItem(sheetName);
    const targetRow = await findNextEmptyRow(context, sheet, "B", DATA_START_ROW, TOTAL_ROW - 1);
    if (targetRow < 0) throw new Error("数据行已满，无法继续添加");

    const formula =
      sheetName === SheetName.SF6Maintenance
        ? sf6MaintenanceFormula(targetRow)
        : sf6RetirementFormula(targetRow);

    writeRow(sheet, targetRow, "A", [
      targetRow - DATA_START_ROW + 1,
      deviceName,
      deviceCode,
      capacity,
      recovered,
      GWP_SF6,
      null,
    ]);
    writeCellFormula(sheet, `G${targetRow}`, formula);

    await context.sync();
  });
}
