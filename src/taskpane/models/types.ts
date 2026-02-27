export interface BasicInfo {
  companyName: string;
  accountingYear: string;
  gridEmissionFactor: number;
  heatEmissionFactor: number;
  enabledSources: EmissionSourceConfig;
}

export interface EmissionSourceConfig {
  fuelCombustion: boolean;
  sf6Emission: boolean;
  purchasedElectricity: boolean;
  purchasedHeat: boolean;
  transmissionLoss: boolean;
}

export interface FuelParam {
  name: string;
  unit: string;
  ncv: number;
  carbonContent: number;
  oxidationRate: number;
  emissionFactor: number;
}

export interface SteamEnthalpyEntry {
  pressure: number;
  temperature: number;
  enthalpy: number;
}

export interface FuelCombustionRow {
  index: number;
  fuelType: string;
  consumption: number;
  ncv: number;
  carbonContent: number;
  oxidationRate: number;
  emissionFactor: number;
  co2Emission: number;
}

export interface SF6OperationRow {
  index: number;
  deviceName: string;
  deviceCode: string;
  gasRefillAmount: number;
  gwp: number;
  co2Equivalent: number;
}

export interface SF6MaintenanceRow {
  index: number;
  deviceName: string;
  deviceCode: string;
  gasCapacity: number;
  gasRecovered: number;
  gwp: number;
  co2Equivalent: number;
}

export type SF6RetirementRow = SF6MaintenanceRow;

export interface ElectricityEmissionRow {
  purchasedElectricity: number;
  greenElectricity: number;
  gridEmissionFactor: number;
  co2Equivalent: number;
}

export interface HeatEmissionRow {
  purchasedHeat: number;
  heatEmissionFactor: number;
  co2Equivalent: number;
}

export interface TransmissionLossRow {
  supplyElectricity: number;
  salesElectricity: number;
  gridEmissionFactor: number;
  co2Equivalent: number;
}

export interface EmissionSummary {
  fuelCombustion: number;
  sf6Emission: number;
  directTotal: number;
  purchasedElectricity: number;
  purchasedHeat: number;
  indirectTotal: number;
  grandTotal: number;
  transmissionLoss: number;
}

export enum SheetName {
  Cover = "封面",
  FuelCombustion = "B.1燃料燃烧排放",
  SF6Operation = "B.2SF6运行泄漏",
  SF6Maintenance = "B.3SF6检修排放",
  SF6Retirement = "B.4SF6退役排放",
  SF6Summary = "B.5SF6逸散汇总",
  Electricity = "B.6购入电力排放",
  Heat = "B.7购入热力排放",
  TransmissionLoss = "B.8输配电损失",
  ResultSummary = "B.9核算结果汇总",
}
