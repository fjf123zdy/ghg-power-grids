import * as React from "react";
import {
  Button,
  makeStyles,
  tokens,
  MessageBar,
  MessageBarBody,
  Spinner,
} from "@fluentui/react-components";
import {
  TableSimple24Regular,
  Checkmark24Regular,
} from "@fluentui/react-icons";
import { BasicInfo } from "../models/types";
import { buildAllSheets } from "../services/tableBuilder";
import { validateBasicInfo } from "../services/dataValidator";

interface TableGeneratorProps {
  info: BasicInfo;
  onGenerated: () => void;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: "16px",
  },
  description: {
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground2,
    lineHeight: tokens.lineHeightBase300,
  },
  sheetList: {
    listStyleType: "none",
    padding: "0",
    margin: "0",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  sheetItem: {
    fontSize: tokens.fontSizeBase200,
    padding: "6px 10px",
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
  },
  successBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px",
    backgroundColor: tokens.colorPaletteGreenBackground1,
    borderRadius: tokens.borderRadiusMedium,
    color: tokens.colorPaletteGreenForeground1,
    fontWeight: tokens.fontWeightSemibold,
  },
});

const TableGenerator: React.FC<TableGeneratorProps> = ({ info, onGenerated }) => {
  const styles = useStyles();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const sheetsToCreate = React.useMemo(() => {
    const sheets: string[] = ["封面"];
    if (info.enabledSources.fuelCombustion) sheets.push("B.1 燃料燃烧排放");
    if (info.enabledSources.sf6Emission) {
      sheets.push("B.2 SF₆运行泄漏排放");
      sheets.push("B.3 SF₆检修排放");
      sheets.push("B.4 SF₆退役排放");
      sheets.push("B.5 SF₆逸散汇总");
    }
    if (info.enabledSources.purchasedElectricity) sheets.push("B.6 购入电力排放");
    if (info.enabledSources.purchasedHeat) sheets.push("B.7 购入热力排放");
    if (info.enabledSources.transmissionLoss) sheets.push("B.8 输配电损失排放");
    sheets.push("B.9 核算结果汇总");
    return sheets;
  }, [info.enabledSources]);

  const handleGenerate = async () => {
    setError(null);
    setSuccess(false);

    const validation = validateBasicInfo(info);
    if (!validation.valid) {
      setError(validation.errors.join("；"));
      return;
    }

    setLoading(true);
    try {
      await buildAllSheets(info);
      setSuccess(true);
      onGenerated();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setError("生成表格失败：" + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.description}>
        根据您选择的排放源，系统将在当前工作簿中自动创建以下核算工作表，
        包含标准表头、预设公式和数据验证规则。
      </div>

      <ul className={styles.sheetList}>
        {sheetsToCreate.map((name) => (
          <li key={name} className={styles.sheetItem}>
            {name}
          </li>
        ))}
      </ul>

      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {success && (
        <div className={styles.successBox}>
          <Checkmark24Regular />
          表格生成成功！请切换到"数据录入"步骤填写活动数据。
        </div>
      )}

      <Button
        appearance="primary"
        icon={loading ? <Spinner size="tiny" /> : <TableSimple24Regular />}
        onClick={handleGenerate}
        disabled={loading}
        size="large"
      >
        {loading ? "正在生成..." : "生成核算表格"}
      </Button>
    </div>
  );
};

export default TableGenerator;
