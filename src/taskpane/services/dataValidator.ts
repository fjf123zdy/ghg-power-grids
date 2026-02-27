import { BasicInfo } from "../models/types";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateBasicInfo(info: BasicInfo): ValidationResult {
  const errors: string[] = [];

  if (!info.companyName || info.companyName.trim().length === 0) {
    errors.push("请输入企业名称");
  }

  if (!info.accountingYear || info.accountingYear.trim().length === 0) {
    errors.push("请输入核算年度");
  }

  if (info.gridEmissionFactor <= 0) {
    errors.push("电网排放因子必须大于0");
  }

  if (info.heatEmissionFactor <= 0) {
    errors.push("热力排放因子必须大于0");
  }

  const src = info.enabledSources;
  if (
    !src.fuelCombustion &&
    !src.sf6Emission &&
    !src.purchasedElectricity &&
    !src.purchasedHeat &&
    !src.transmissionLoss
  ) {
    errors.push("请至少选择一个排放源");
  }

  return { valid: errors.length === 0, errors };
}

export function validatePositiveNumber(value: number, fieldName: string): string | null {
  if (isNaN(value) || value < 0) {
    return `${fieldName}必须为非负数`;
  }
  return null;
}

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || value.trim().length === 0) {
    return `${fieldName}不能为空`;
  }
  return null;
}

export function validateFuelRow(
  fuelName: string,
  consumption: number
): ValidationResult {
  const errors: string[] = [];

  const reqErr = validateRequired(fuelName, "燃料品种");
  if (reqErr) errors.push(reqErr);

  const numErr = validatePositiveNumber(consumption, "消耗量");
  if (numErr) errors.push(numErr);

  return { valid: errors.length === 0, errors };
}

export function validateSF6OperationRow(
  deviceName: string,
  _deviceCode: string,
  refillAmount: number
): ValidationResult {
  const errors: string[] = [];

  const nameErr = validateRequired(deviceName, "设备名称");
  if (nameErr) errors.push(nameErr);

  const amtErr = validatePositiveNumber(refillAmount, "补入量");
  if (amtErr) errors.push(amtErr);

  return { valid: errors.length === 0, errors };
}

export function validateSF6MaintenanceRow(
  deviceName: string,
  _deviceCode: string,
  capacity: number,
  recovered: number
): ValidationResult {
  const errors: string[] = [];

  const nameErr = validateRequired(deviceName, "设备名称");
  if (nameErr) errors.push(nameErr);

  const capErr = validatePositiveNumber(capacity, "绝缘气体容量");
  if (capErr) errors.push(capErr);

  const recErr = validatePositiveNumber(recovered, "实际回收量");
  if (recErr) errors.push(recErr);

  if (!isNaN(capacity) && !isNaN(recovered) && recovered > capacity) {
    errors.push("实际回收量不能超过绝缘气体容量");
  }

  return { valid: errors.length === 0, errors };
}
