import { FuelParam } from "./types";

export const FUEL_PARAMS: FuelParam[] = [
  {
    name: "无烟煤",
    unit: "t",
    ncv: 26.7,
    carbonContent: 27.49e-3,
    oxidationRate: 94,
    emissionFactor: 2.5298,
  },
  {
    name: "一般烟煤",
    unit: "t",
    ncv: 19.57,
    carbonContent: 26.18e-3,
    oxidationRate: 93,
    emissionFactor: 1.7471,
  },
  {
    name: "焦炭",
    unit: "t",
    ncv: 28.435,
    carbonContent: 29.42e-3,
    oxidationRate: 93,
    emissionFactor: 2.8527,
  },
  {
    name: "燃料油",
    unit: "t",
    ncv: 41.816,
    carbonContent: 21.1e-3,
    oxidationRate: 98,
    emissionFactor: 3.1705,
  },
  {
    name: "汽油",
    unit: "t",
    ncv: 43.07,
    carbonContent: 18.9e-3,
    oxidationRate: 98,
    emissionFactor: 2.9251,
  },
  {
    name: "柴油",
    unit: "t",
    ncv: 42.652,
    carbonContent: 20.2e-3,
    oxidationRate: 98,
    emissionFactor: 3.0959,
  },
  {
    name: "煤油",
    unit: "t",
    ncv: 43.07,
    carbonContent: 19.6e-3,
    oxidationRate: 98,
    emissionFactor: 3.0334,
  },
  {
    name: "液化石油气",
    unit: "t",
    ncv: 50.179,
    carbonContent: 17.2e-3,
    oxidationRate: 98,
    emissionFactor: 3.1013,
  },
  {
    name: "天然气",
    unit: "10⁴Nm³",
    ncv: 389.31,
    carbonContent: 15.3e-3,
    oxidationRate: 99,
    emissionFactor: 21.6219,
  },
  {
    name: "液化天然气",
    unit: "t",
    ncv: 44.2,
    carbonContent: 17.2e-3,
    oxidationRate: 98,
    emissionFactor: 2.7318,
  },
];

export function getFuelByName(name: string): FuelParam | undefined {
  return FUEL_PARAMS.find((f) => f.name === name);
}
