/* global Excel */

export interface CellStyle {
  bold?: boolean;
  fontSize?: number;
  horizontalAlignment?: Excel.HorizontalAlignment;
  verticalAlignment?: Excel.VerticalAlignment;
  wrapText?: boolean;
  numberFormat?: string;
  fill?: string;
  fontColor?: string;
  borders?: boolean;
}

export async function ensureWorksheet(
  context: Excel.RequestContext,
  name: string
): Promise<Excel.Worksheet> {
  const sheets = context.workbook.worksheets;
  sheets.load("items/name");
  await context.sync();

  const existing = sheets.items.find((s) => s.name === name);
  if (existing) return existing;

  const sheet = sheets.add(name);
  return sheet;
}

export function writeRow(
  sheet: Excel.Worksheet,
  row: number,
  startCol: string,
  values: (string | number | null)[]
): void {
  const endCol = String.fromCharCode(startCol.charCodeAt(0) + values.length - 1);
  const range = sheet.getRange(`${startCol}${row}:${endCol}${row}`);
  range.values = [values];
}

export function writeCell(
  sheet: Excel.Worksheet,
  cell: string,
  value: string | number
): void {
  const range = sheet.getRange(cell);
  range.values = [[value]];
}

export function writeCellFormula(
  sheet: Excel.Worksheet,
  cell: string,
  formula: string
): void {
  const range = sheet.getRange(cell);
  range.formulas = [[formula]];
}

export function setColumnWidths(
  sheet: Excel.Worksheet,
  widths: { col: string; width: number }[]
): void {
  for (const w of widths) {
    const range = sheet.getRange(`${w.col}:${w.col}`);
    range.format.columnWidth = w.width;
  }
}

export function applyStyle(
  sheet: Excel.Worksheet,
  rangeAddress: string,
  style: CellStyle
): void {
  const range = sheet.getRange(rangeAddress);
  const fmt = range.format;

  if (style.bold !== undefined) fmt.font.bold = style.bold;
  if (style.fontSize !== undefined) fmt.font.size = style.fontSize;
  if (style.horizontalAlignment !== undefined) fmt.horizontalAlignment = style.horizontalAlignment;
  if (style.verticalAlignment !== undefined) fmt.verticalAlignment = style.verticalAlignment;
  if (style.wrapText !== undefined) fmt.wrapText = style.wrapText;
  if (style.numberFormat !== undefined) range.numberFormat = [[style.numberFormat]];
  if (style.fill !== undefined) fmt.fill.color = style.fill;
  if (style.fontColor !== undefined) fmt.font.color = style.fontColor;

  if (style.borders) {
    const borderItems: Excel.BorderIndex[] = [
      Excel.BorderIndex.edgeTop,
      Excel.BorderIndex.edgeBottom,
      Excel.BorderIndex.edgeLeft,
      Excel.BorderIndex.edgeRight,
      Excel.BorderIndex.insideHorizontal,
      Excel.BorderIndex.insideVertical,
    ];
    for (const bi of borderItems) {
      const border = range.format.borders.getItem(bi);
      border.style = Excel.BorderLineStyle.continuous;
      border.color = "#000000";
    }
  }
}

export function applyHeaderStyle(
  sheet: Excel.Worksheet,
  rangeAddress: string
): void {
  applyStyle(sheet, rangeAddress, {
    bold: true,
    fontSize: 11,
    horizontalAlignment: Excel.HorizontalAlignment.center,
    verticalAlignment: Excel.VerticalAlignment.center,
    wrapText: true,
    fill: "#4472C4",
    fontColor: "#FFFFFF",
    borders: true,
  });
}

export function applyTitleStyle(
  sheet: Excel.Worksheet,
  rangeAddress: string
): void {
  applyStyle(sheet, rangeAddress, {
    bold: true,
    fontSize: 14,
    horizontalAlignment: Excel.HorizontalAlignment.center,
  });
}

export function setNumberFormatForColumn(
  sheet: Excel.Worksheet,
  col: string,
  startRow: number,
  endRow: number,
  format: string
): void {
  if (endRow < startRow) return;
  const range = sheet.getRange(`${col}${startRow}:${col}${endRow}`);
  const formats = [];
  for (let i = startRow; i <= endRow; i++) {
    formats.push([format]);
  }
  range.numberFormat = formats;
}

export function addDataValidationList(
  sheet: Excel.Worksheet,
  rangeAddress: string,
  listItems: string[]
): void {
  const range = sheet.getRange(rangeAddress);
  range.dataValidation.rule = {
    list: {
      inCellDropDown: true,
      source: listItems.join(","),
    },
  };
}

export function mergeCells(
  sheet: Excel.Worksheet,
  rangeAddress: string
): void {
  const range = sheet.getRange(rangeAddress);
  range.merge(false);
}

export async function deleteWorksheetIfExists(
  context: Excel.RequestContext,
  name: string
): Promise<void> {
  const sheets = context.workbook.worksheets;
  sheets.load("items/name");
  await context.sync();

  const existing = sheets.items.find((s) => s.name === name);
  if (existing) {
    existing.delete();
    await context.sync();
  }
}

function colIndexToLetter(index: number): string {
  let result = "";
  let n = index;
  while (n >= 0) {
    result = String.fromCharCode((n % 26) + 65) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

function colLetterToIndex(col: string): number {
  let index = 0;
  for (let i = 0; i < col.length; i++) {
    index = index * 26 + (col.charCodeAt(i) - 64);
  }
  return index - 1;
}

export function greyOutUnusedArea(
  sheet: Excel.Worksheet,
  lastDataCol: string,
  lastDataRow: number
): void {
  const GREY_FILL = "#F2F2F2";
  const GREY_FONT = "#F2F2F2";
  const GREY_ROWS = 60;
  const GREY_COLS = 30;

  const lastColIdx = colLetterToIndex(lastDataCol);
  const nextCol = colIndexToLetter(lastColIdx + 1);
  const endCol = colIndexToLetter(lastColIdx + GREY_COLS);
  const rightRange = sheet.getRange(`${nextCol}1:${endCol}${lastDataRow + GREY_ROWS}`);
  rightRange.format.fill.color = GREY_FILL;
  rightRange.format.font.color = GREY_FONT;

  const belowRange = sheet.getRange(`A${lastDataRow + 1}:${endCol}${lastDataRow + GREY_ROWS}`);
  belowRange.format.fill.color = GREY_FILL;
  belowRange.format.font.color = GREY_FONT;
}
