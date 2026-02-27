import { SteamEnthalpyEntry } from "./types";

export const STEAM_ENTHALPY_TABLE: SteamEnthalpyEntry[] = [
  { pressure: 0.015, temperature: 54.0, enthalpy: 2598.9 },
  { pressure: 0.02, temperature: 60.09, enthalpy: 2609.6 },
  { pressure: 0.025, temperature: 64.99, enthalpy: 2618.1 },
  { pressure: 0.03, temperature: 69.12, enthalpy: 2625.3 },
  { pressure: 0.04, temperature: 75.89, enthalpy: 2636.8 },
  { pressure: 0.05, temperature: 81.35, enthalpy: 2645.0 },
  { pressure: 0.06, temperature: 85.95, enthalpy: 2653.6 },
  { pressure: 0.07, temperature: 89.96, enthalpy: 2660.2 },
  { pressure: 0.08, temperature: 93.51, enthalpy: 2666.0 },
  { pressure: 0.09, temperature: 96.71, enthalpy: 2671.1 },
  { pressure: 0.1, temperature: 99.63, enthalpy: 2675.7 },
  { pressure: 0.12, temperature: 104.81, enthalpy: 2683.8 },
  { pressure: 0.14, temperature: 109.32, enthalpy: 2690.8 },
  { pressure: 0.16, temperature: 113.32, enthalpy: 2696.8 },
  { pressure: 0.18, temperature: 116.93, enthalpy: 2702.1 },
  { pressure: 0.2, temperature: 120.23, enthalpy: 2706.9 },
  { pressure: 0.25, temperature: 127.43, enthalpy: 2717.2 },
  { pressure: 0.3, temperature: 133.54, enthalpy: 2725.5 },
  { pressure: 0.35, temperature: 138.88, enthalpy: 2732.5 },
  { pressure: 0.4, temperature: 143.62, enthalpy: 2738.5 },
  { pressure: 0.45, temperature: 147.92, enthalpy: 2743.8 },
  { pressure: 0.5, temperature: 151.85, enthalpy: 2748.5 },
  { pressure: 0.6, temperature: 158.84, enthalpy: 2756.4 },
  { pressure: 0.7, temperature: 164.96, enthalpy: 2762.9 },
  { pressure: 0.8, temperature: 170.42, enthalpy: 2768.4 },
  { pressure: 0.9, temperature: 175.36, enthalpy: 2773.0 },
  { pressure: 1.0, temperature: 179.88, enthalpy: 2777.0 },
  { pressure: 1.2, temperature: 187.96, enthalpy: 2783.7 },
  { pressure: 1.4, temperature: 195.04, enthalpy: 2789.7 },
  { pressure: 1.6, temperature: 201.37, enthalpy: 2793.4 },
  { pressure: 1.8, temperature: 207.11, enthalpy: 2795.7 },
  { pressure: 2.0, temperature: 212.37, enthalpy: 2797.4 },
  { pressure: 2.2, temperature: 217.24, enthalpy: 2799.1 },
  { pressure: 2.4, temperature: 221.78, enthalpy: 2800.4 },
  { pressure: 2.6, temperature: 226.03, enthalpy: 2801.2 },
  { pressure: 2.8, temperature: 230.04, enthalpy: 2801.7 },
  { pressure: 3.0, temperature: 233.84, enthalpy: 2801.9 },
  { pressure: 3.5, temperature: 242.54, enthalpy: 2801.3 },
  { pressure: 4.0, temperature: 250.33, enthalpy: 2799.4 },
  { pressure: 5.0, temperature: 263.92, enthalpy: 2792.8 },
  { pressure: 6.0, temperature: 275.56, enthalpy: 2783.3 },
  { pressure: 7.0, temperature: 285.8, enthalpy: 2771.4 },
  { pressure: 8.0, temperature: 294.98, enthalpy: 2757.5 },
  { pressure: 9.0, temperature: 303.31, enthalpy: 2741.8 },
  { pressure: 10.0, temperature: 310.96, enthalpy: 2724.4 },
  { pressure: 11.0, temperature: 318.04, enthalpy: 2705.4 },
  { pressure: 12.0, temperature: 324.64, enthalpy: 2684.8 },
  { pressure: 13.0, temperature: 330.81, enthalpy: 2662.4 },
  { pressure: 14.0, temperature: 336.63, enthalpy: 2638.3 },
  { pressure: 15.0, temperature: 342.12, enthalpy: 2611.6 },
  { pressure: 16.0, temperature: 347.32, enthalpy: 2582.7 },
  { pressure: 17.0, temperature: 352.26, enthalpy: 2550.8 },
  { pressure: 18.0, temperature: 356.96, enthalpy: 2514.4 },
  { pressure: 19.0, temperature: 361.44, enthalpy: 2470.1 },
  { pressure: 20.0, temperature: 365.71, enthalpy: 2413.9 },
  { pressure: 21.0, temperature: 369.79, enthalpy: 2340.2 },
  { pressure: 22.0, temperature: 373.68, enthalpy: 2192.5 },
];

/**
 * Linear interpolation to find enthalpy for a given pressure.
 * Returns undefined if pressure is out of table range.
 */
export function lookupEnthalpy(pressureMPa: number): number | undefined {
  const table = STEAM_ENTHALPY_TABLE;
  if (pressureMPa < table[0].pressure || pressureMPa > table[table.length - 1].pressure) {
    return undefined;
  }
  for (let i = 0; i < table.length - 1; i++) {
    if (pressureMPa >= table[i].pressure && pressureMPa <= table[i + 1].pressure) {
      const ratio =
        (pressureMPa - table[i].pressure) / (table[i + 1].pressure - table[i].pressure);
      return table[i].enthalpy + ratio * (table[i + 1].enthalpy - table[i].enthalpy);
    }
  }
  return undefined;
}
