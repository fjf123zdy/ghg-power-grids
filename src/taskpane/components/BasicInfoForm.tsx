import * as React from "react";
import {
  makeStyles,
  tokens,
  Input,
  Label,
  SpinButton,
  Field,
} from "@fluentui/react-components";
import { BasicInfo } from "../models/types";
import { DEFAULT_GRID_EMISSION_FACTOR, DEFAULT_HEAT_EMISSION_FACTOR } from "../utils/constants";
import EmissionSourceSelector from "./EmissionSourceSelector";

interface BasicInfoFormProps {
  info: BasicInfo;
  onChange: (info: BasicInfo) => void;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "16px",
  },
  sectionTitle: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    marginTop: "8px",
    marginBottom: "4px",
    color: tokens.colorBrandForeground1,
  },
  fieldRow: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  hint: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
});

const BasicInfoForm: React.FC<BasicInfoFormProps> = ({ info, onChange }) => {
  const styles = useStyles();

  const updateField = <K extends keyof BasicInfo>(key: K, value: BasicInfo[K]) => {
    onChange({ ...info, [key]: value });
  };

  return (
    <div className={styles.container}>
      <div className={styles.sectionTitle}>企业基本信息</div>

      <Field label="企业名称" required>
        <Input
          value={info.companyName}
          onChange={(_e, data) => updateField("companyName", data.value)}
          placeholder="请输入电网企业名称"
        />
      </Field>

      <Field label="核算年度" required>
        <Input
          value={info.accountingYear}
          onChange={(_e, data) => updateField("accountingYear", data.value)}
          placeholder="例如：2025"
        />
      </Field>

      <div className={styles.sectionTitle}>排放因子参数</div>

      <div className={styles.fieldRow}>
        <Label>电网排放因子 (tCO₂/MWh)</Label>
        <SpinButton
          value={info.gridEmissionFactor}
          onChange={(_e, data) => {
            if (data.value !== undefined && data.value !== null) {
              updateField("gridEmissionFactor", data.value);
            }
          }}
          min={0}
          step={0.0001}
        />
        <span className={styles.hint}>默认值: {DEFAULT_GRID_EMISSION_FACTOR}</span>
      </div>

      <div className={styles.fieldRow}>
        <Label>热力供应排放因子 (tCO₂/GJ)</Label>
        <SpinButton
          value={info.heatEmissionFactor}
          onChange={(_e, data) => {
            if (data.value !== undefined && data.value !== null) {
              updateField("heatEmissionFactor", data.value);
            }
          }}
          min={0}
          step={0.01}
        />
        <span className={styles.hint}>默认值: {DEFAULT_HEAT_EMISSION_FACTOR}</span>
      </div>

      <div className={styles.sectionTitle}>核算边界与排放源</div>

      <EmissionSourceSelector
        config={info.enabledSources}
        onChange={(sources) => updateField("enabledSources", sources)}
      />
    </div>
  );
};

export default BasicInfoForm;
