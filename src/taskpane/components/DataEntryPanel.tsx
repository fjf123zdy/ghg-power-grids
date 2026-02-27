import * as React from "react";
import {
  makeStyles,
  tokens,
  Button,
  Input,
  Label,
  Dropdown,
  Option,
  Field,
  MessageBar,
  MessageBarBody,
  Divider,
} from "@fluentui/react-components";
import { Add24Regular } from "@fluentui/react-icons";
import { SheetName, BasicInfo } from "../models/types";
import { FUEL_PARAMS } from "../models/defaultParams";
import { addFuelRow, addSF6OperationRow, addSF6MaintenanceRow } from "../services/tableBuilder";
import {
  validateFuelRow,
  validateSF6OperationRow,
  validateSF6MaintenanceRow,
} from "../services/dataValidator";
import { navigateToSheet } from "../services/reportBuilder";

interface DataEntryPanelProps {
  info: BasicInfo;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "16px",
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "10px",
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
  },
  sectionTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
    cursor: "pointer",
    ":hover": {
      textDecoration: "underline",
    },
  },
  fieldRow: {
    display: "flex",
    gap: "8px",
    alignItems: "flex-end",
  },
  fieldRowItem: {
    flex: 1,
  },
  hint: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
    marginTop: "4px",
  },
});

const DataEntryPanel: React.FC<DataEntryPanelProps> = ({ info }) => {
  const styles = useStyles();
  const [error, setError] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const [fuelName, setFuelName] = React.useState<string>(FUEL_PARAMS[0].name);
  const [fuelConsumption, setFuelConsumption] = React.useState<string>("");

  const [sf6DeviceName, setSf6DeviceName] = React.useState("");
  const [sf6DeviceCode, setSf6DeviceCode] = React.useState("");
  const [sf6RefillAmount, setSf6RefillAmount] = React.useState("");

  const [mDeviceName, setMDeviceName] = React.useState("");
  const [mDeviceCode, setMDeviceCode] = React.useState("");
  const [mCapacity, setMCapacity] = React.useState("");
  const [mRecovered, setMRecovered] = React.useState("");
  const [mType, setMType] = React.useState<"maintenance" | "retirement">("maintenance");

  const showMessage = (msg: string) => {
    setSuccessMsg(msg);
    setError(null);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleAddFuel = async () => {
    const consumption = parseFloat(fuelConsumption);
    const validation = validateFuelRow(fuelName, consumption);
    if (!validation.valid) {
      setError(validation.errors.join("；"));
      return;
    }
    try {
      await addFuelRow(fuelName, consumption);
      setFuelConsumption("");
      showMessage(`已添加 ${fuelName} ${consumption} 到燃料燃烧表`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleAddSF6Op = async () => {
    const amount = parseFloat(sf6RefillAmount);
    const validation = validateSF6OperationRow(sf6DeviceName, sf6DeviceCode, amount);
    if (!validation.valid) {
      setError(validation.errors.join("；"));
      return;
    }
    try {
      await addSF6OperationRow(sf6DeviceName, sf6DeviceCode, amount);
      setSf6DeviceName("");
      setSf6DeviceCode("");
      setSf6RefillAmount("");
      showMessage("已添加SF₆运行泄漏数据");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleAddSF6M = async () => {
    const cap = parseFloat(mCapacity);
    const rec = parseFloat(mRecovered);
    const validation = validateSF6MaintenanceRow(mDeviceName, mDeviceCode, cap, rec);
    if (!validation.valid) {
      setError(validation.errors.join("；"));
      return;
    }
    const sheetName =
      mType === "maintenance" ? SheetName.SF6Maintenance : SheetName.SF6Retirement;
    try {
      await addSF6MaintenanceRow(sheetName, mDeviceName, mDeviceCode, cap, rec);
      setMDeviceName("");
      setMDeviceCode("");
      setMCapacity("");
      setMRecovered("");
      showMessage(`已添加SF₆${mType === "maintenance" ? "检修" : "退役"}数据`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className={styles.container}>
      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}
      {successMsg && (
        <MessageBar intent="success">
          <MessageBarBody>{successMsg}</MessageBarBody>
        </MessageBar>
      )}

      <div className={styles.hint}>
        您也可以直接在 Excel 工作表中输入数据，公式会自动计算排放量。
        以下面板提供快捷录入功能。
      </div>

      {info.enabledSources.fuelCombustion && (
        <>
          <Divider>燃料燃烧</Divider>
          <div className={styles.section}>
            <span
              className={styles.sectionTitle}
              onClick={() => navigateToSheet(SheetName.FuelCombustion)}
            >
              表 B.1 燃料燃烧排放 →
            </span>
            <Field label="燃料品种">
              <Dropdown
                value={fuelName}
                selectedOptions={[fuelName]}
                onOptionSelect={(_e, data) => {
                  if (data.optionValue) setFuelName(data.optionValue);
                }}
              >
                {FUEL_PARAMS.map((f) => (
                  <Option key={f.name} value={f.name} text={`${f.name} (${f.unit})`}>
                    {`${f.name} (${f.unit})`}
                  </Option>
                ))}
              </Dropdown>
            </Field>
            <div className={styles.fieldRow}>
              <div className={styles.fieldRowItem}>
                <Label>消耗量</Label>
                <Input
                  type="number"
                  value={fuelConsumption}
                  onChange={(_e, data) => setFuelConsumption(data.value)}
                  placeholder="输入消耗量"
                />
              </div>
              <Button
                appearance="primary"
                icon={<Add24Regular />}
                onClick={handleAddFuel}
              >
                添加
              </Button>
            </div>
            <span className={styles.hint}>
              选择燃料后，缺省参数（低位发热量、含碳量、碳氧化率）将自动填入
            </span>
          </div>
        </>
      )}

      {info.enabledSources.sf6Emission && (
        <>
          <Divider>SF₆逸散排放</Divider>
          <div className={styles.section}>
            <span
              className={styles.sectionTitle}
              onClick={() => navigateToSheet(SheetName.SF6Operation)}
            >
              表 B.2 运行泄漏 →
            </span>
            <div className={styles.fieldRow}>
              <div className={styles.fieldRowItem}>
                <Label>设备名称</Label>
                <Input
                  value={sf6DeviceName}
                  onChange={(_e, d) => setSf6DeviceName(d.value)}
                  placeholder="如: A变电站01断路器"
                />
              </div>
            </div>
            <div className={styles.fieldRow}>
              <div className={styles.fieldRowItem}>
                <Label>设备编号</Label>
                <Input
                  value={sf6DeviceCode}
                  onChange={(_e, d) => setSf6DeviceCode(d.value)}
                />
              </div>
              <div className={styles.fieldRowItem}>
                <Label>补入量(kg)</Label>
                <Input
                  type="number"
                  value={sf6RefillAmount}
                  onChange={(_e, d) => setSf6RefillAmount(d.value)}
                />
              </div>
              <Button appearance="primary" icon={<Add24Regular />} onClick={handleAddSF6Op}>
                添加
              </Button>
            </div>
          </div>

          <div className={styles.section}>
            <span
              className={styles.sectionTitle}
              onClick={() =>
                navigateToSheet(
                  mType === "maintenance" ? SheetName.SF6Maintenance : SheetName.SF6Retirement
                )
              }
            >
              表 B.3/B.4 检修/退役 →
            </span>
            <Field label="类型">
              <Dropdown
                value={mType === "maintenance" ? "检修" : "退役"}
                selectedOptions={[mType]}
                onOptionSelect={(_e, data) => {
                  if (data.optionValue) setMType(data.optionValue as "maintenance" | "retirement");
                }}
              >
                <Option value="maintenance">检修</Option>
                <Option value="retirement">退役</Option>
              </Dropdown>
            </Field>
            <div className={styles.fieldRow}>
              <div className={styles.fieldRowItem}>
                <Label>设备名称</Label>
                <Input value={mDeviceName} onChange={(_e, d) => setMDeviceName(d.value)} />
              </div>
              <div className={styles.fieldRowItem}>
                <Label>设备编号</Label>
                <Input value={mDeviceCode} onChange={(_e, d) => setMDeviceCode(d.value)} />
              </div>
            </div>
            <div className={styles.fieldRow}>
              <div className={styles.fieldRowItem}>
                <Label>容量(kg)</Label>
                <Input type="number" value={mCapacity} onChange={(_e, d) => setMCapacity(d.value)} />
              </div>
              <div className={styles.fieldRowItem}>
                <Label>回收量(kg)</Label>
                <Input
                  type="number"
                  value={mRecovered}
                  onChange={(_e, d) => setMRecovered(d.value)}
                />
              </div>
              <Button appearance="primary" icon={<Add24Regular />} onClick={handleAddSF6M}>
                添加
              </Button>
            </div>
          </div>
        </>
      )}

      {(info.enabledSources.purchasedElectricity ||
        info.enabledSources.purchasedHeat ||
        info.enabledSources.transmissionLoss) && (
        <>
          <Divider>间接排放 / 输配电损失</Divider>
          <div className={styles.section}>
            <div className={styles.hint}>
              购入电力、购入热力和输配电损失数据请直接在对应工作表中输入。
              点击下方链接跳转到对应工作表。
            </div>
            {info.enabledSources.purchasedElectricity && (
              <Button
                appearance="subtle"
                onClick={() => navigateToSheet(SheetName.Electricity)}
              >
                → 表 B.6 购入电力排放
              </Button>
            )}
            {info.enabledSources.purchasedHeat && (
              <Button
                appearance="subtle"
                onClick={() => navigateToSheet(SheetName.Heat)}
              >
                → 表 B.7 购入热力排放
              </Button>
            )}
            {info.enabledSources.transmissionLoss && (
              <Button
                appearance="subtle"
                onClick={() => navigateToSheet(SheetName.TransmissionLoss)}
              >
                → 表 B.8 输配电损失
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DataEntryPanel;
