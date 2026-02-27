import { SheetName } from "../models/types";

/**
 * Fuel combustion CO2 emission formula (DL/T 2726 Formula 2):
 * E = AD × NCV × CC × OF × 44/12
 * In the spreadsheet: =C{row}*D{row}*E{row}*(F{row}/100)*44/12
 *
 * Column layout for B.1:
 * A=序号, B=燃料品种, C=消耗量, D=低位发热量, E=单位热值含碳量, F=碳氧化率(%), G=排放因子, H=CO2排放量
 */
export function fuelCombustionFormula(row: number): string {
  return `=C${row}*D${row}*E${row}*(F${row}/100)*44/12`;
}

export function fuelEmissionFactorFormula(row: number): string {
  return `=D${row}*E${row}*(F${row}/100)*44/12`;
}

/**
 * SF6 operation leak formula (DL/T 2726 Formula 4):
 * E = Σ(refill_i) × GWP × 10^-3
 *
 * Column layout for B.2:
 * A=序号, B=设备名称, C=设备编号, D=补入量(kg), E=GWP, F=CO2当量
 */
export function sf6OperationFormula(row: number): string {
  return `=D${row}*E${row}*0.001`;
}

/**
 * SF6 maintenance formula (DL/T 2726 Formula 5):
 * E = Σ(capacity_j - recovered_j) × GWP × 10^-3
 *
 * Column layout for B.3/B.4:
 * A=序号, B=设备名称, C=设备编号, D=容量(kg), E=回收量(kg), F=GWP, G=CO2当量
 */
export function sf6MaintenanceFormula(row: number): string {
  return `=(D${row}-E${row})*F${row}*0.001`;
}

export const sf6RetirementFormula = sf6MaintenanceFormula;

/**
 * Purchased electricity emission formula (DL/T 2726 Formula 7):
 * E = (AD_elec - AD_green) × EF_grid
 *
 * Column layout for B.6:
 * A=购入使用电量(MWh), B=购入绿电电量(MWh), C=电网排放因子, D=CO2当量
 */
export function electricityEmissionFormula(row: number): string {
  return `=(A${row}-B${row})*C${row}`;
}

/**
 * Purchased heat emission formula (DL/T 2726 Formula 8):
 * E = AD_heat × EF_heat
 *
 * Column layout for B.7:
 * A=购入热量(GJ), B=热力排放因子, C=CO2当量
 */
export function heatEmissionFormula(row: number): string {
  return `=A${row}*B${row}`;
}

/**
 * Transmission loss emission formula (DL/T 2726 Formula 12):
 * E = AD_loss × EF_grid
 * where AD_loss = supply - sales
 *
 * Column layout for B.8:
 * A=供电量, B=售电量, C=电网排放因子, D=CO2当量
 */
export function transmissionLossFormula(row: number): string {
  return `=(A${row}-B${row})*C${row}`;
}

export function sumFormula(col: string, startRow: number, endRow: number): string {
  return `=SUM(${col}${startRow}:${col}${endRow})`;
}

/**
 * Cross-sheet reference formulas for B.5 SF6 summary
 */
export function sf6SummaryFormulas(): { label: string; formula: string }[] {
  const b2Sheet = `'${SheetName.SF6Operation}'`;
  const b3Sheet = `'${SheetName.SF6Maintenance}'`;
  const b4Sheet = `'${SheetName.SF6Retirement}'`;

  return [
    { label: "运行过程泄漏排放量", formula: `=${b2Sheet}!F102` },
    { label: "检修过程排放量", formula: `=${b3Sheet}!G102` },
    { label: "设备退役排放量", formula: `=${b4Sheet}!G102` },
  ];
}

/**
 * Cross-sheet reference formulas for B.9 final summary.
 * The totals row in each sub-sheet is at row 102 (supporting up to 100 data rows).
 */
export function resultSummaryFormulas(): {
  label: string;
  formula: string;
  isSubtotal?: boolean;
  isSeparate?: boolean;
}[] {
  const b1Sheet = `'${SheetName.FuelCombustion}'`;
  const b5Sheet = `'${SheetName.SF6Summary}'`;
  const b6Sheet = `'${SheetName.Electricity}'`;
  const b7Sheet = `'${SheetName.Heat}'`;
  const b8Sheet = `'${SheetName.TransmissionLoss}'`;

  return [
    { label: "燃料燃烧排放量", formula: `=${b1Sheet}!H102` },
    { label: "六氟化硫逸散排放量", formula: `=${b5Sheet}!B6` },
    { label: "直接排放合计", formula: "=B4+B5", isSubtotal: true },
    { label: "购入使用电力排放量", formula: `=${b6Sheet}!D4` },
    { label: "购入使用热力排放量", formula: `=${b7Sheet}!C4` },
    { label: "间接排放合计", formula: "=B7+B8", isSubtotal: true },
    { label: "电网企业温室气体排放总量", formula: "=B6+B9", isSubtotal: true },
    { label: "输配电损失引起的排放量", formula: `=${b8Sheet}!D4`, isSeparate: true },
  ];
}
