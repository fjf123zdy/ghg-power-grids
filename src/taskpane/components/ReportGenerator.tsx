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
  DocumentBulletList24Regular,
  Checkmark24Regular,
} from "@fluentui/react-icons";
import { SheetName } from "../models/types";
import { formatReport, navigateToSheet } from "../services/reportBuilder";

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
  summaryCard: {
    padding: "12px",
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
    fontSize: tokens.fontSizeBase200,
  },
  formulaNote: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
    marginTop: "8px",
    padding: "8px",
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
    lineHeight: "1.6",
  },
});

const ReportGenerator: React.FC = () => {
  const styles = useStyles();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const handleGenerate = async () => {
    setError(null);
    setSuccess(false);
    setLoading(true);
    try {
      await formatReport();
      setSuccess(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.description}>
        点击下方按钮，系统将自动整理核算结果汇总表（B.9），
        应用格式化样式，并跳转到核算结果页面。
      </div>

      <div className={styles.summaryCard}>
        <strong>核算结果包含：</strong>
        <br />
        ・直接排放合计（燃料燃烧 + SF₆逸散）
        <br />
        ・间接排放合计（购入电力 + 购入热力）
        <br />
        ・电网企业温室气体排放总量
        <br />
        ・输配电损失引起的排放量（单独列出）
      </div>

      <div className={styles.formulaNote}>
        <strong>核算公式依据 DL/T 2726-2023：</strong>
        <br />
        E_总 = E_直接 + E_间接
        <br />
        E_直接 = E_燃烧 + E_SF₆
        <br />
        E_间接 = E_用电 + E_用热
        <br />
        E_网损 单独核算，不计入总量
      </div>

      {error && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {success && (
        <div className={styles.successBox}>
          <Checkmark24Regular />
          报告生成成功！已跳转到核算结果汇总表。
        </div>
      )}

      <Button
        appearance="primary"
        icon={loading ? <Spinner size="tiny" /> : <DocumentBulletList24Regular />}
        onClick={handleGenerate}
        disabled={loading}
        size="large"
      >
        {loading ? "正在生成..." : "生成核算报告"}
      </Button>

      <Button
        appearance="subtle"
        onClick={() => navigateToSheet(SheetName.ResultSummary)}
      >
        → 查看核算结果汇总表
      </Button>
    </div>
  );
};

export default ReportGenerator;
