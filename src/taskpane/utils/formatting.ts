import { DECIMAL_PLACES } from "./constants";

export function getNumberFormat(decimalPlaces: number): string {
  if (decimalPlaces <= 0) return "#,##0";
  return "#,##0." + "0".repeat(decimalPlaces);
}

export const NUMBER_FORMATS = {
  fuelConsumption: getNumberFormat(DECIMAL_PLACES.fuelConsumption),
  fuelCarbonContent: getNumberFormat(DECIMAL_PLACES.fuelCarbonContent),
  fuelNCV: getNumberFormat(DECIMAL_PLACES.fuelNCV),
  fuelCarbonPerHeat: "0.00000E+00",
  co2Emission: getNumberFormat(DECIMAL_PLACES.co2Emission),
  gasAmount: getNumberFormat(DECIMAL_PLACES.gasAmount),
  electricityAmount: getNumberFormat(DECIMAL_PLACES.electricityAmount),
  heatAmount: getNumberFormat(DECIMAL_PLACES.heatAmount),
  percentage: "0",
  integer: "#,##0",
  emissionFactor: "#,##0.0000",
} as const;
