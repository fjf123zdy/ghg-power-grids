import * as React from "react";
import { makeStyles, tokens, Badge } from "@fluentui/react-components";

interface StatusPanelProps {
  currentStep: number;
  tablesGenerated: boolean;
}

interface StepInfo {
  label: string;
  description: string;
}

const STEPS: StepInfo[] = [
  { label: "基础信息", description: "配置企业信息与排放源" },
  { label: "生成表格", description: "自动创建核算工作表" },
  { label: "数据录入", description: "输入活动水平数据" },
  { label: "生成报告", description: "汇总核算结果" },
];

const useStyles = makeStyles({
  container: {
    display: "flex",
    gap: "4px",
    padding: "8px 16px",
    backgroundColor: tokens.colorNeutralBackground2,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    overflowX: "auto",
  },
  step: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: tokens.fontSizeBase100,
    whiteSpace: "nowrap",
  },
  active: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
  },
  inactive: {
    color: tokens.colorNeutralForeground3,
  },
  arrow: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
  },
});

const StatusPanel: React.FC<StatusPanelProps> = ({ currentStep, tablesGenerated }) => {
  const styles = useStyles();

  const getStepStatus = (index: number): "danger" | "success" | "informative" | "important" => {
    if (index < currentStep) return "success";
    if (index === currentStep) return "important";
    if (index === 1 && !tablesGenerated) return "informative";
    return "informative";
  };

  return (
    <div className={styles.container}>
      {STEPS.map((step, i) => (
        <React.Fragment key={i}>
          <div className={`${styles.step} ${i === currentStep ? styles.active : styles.inactive}`}>
            <Badge
              appearance="filled"
              color={getStepStatus(i)}
              size="small"
            >
              {i + 1}
            </Badge>
            {step.label}
          </div>
          {i < STEPS.length - 1 && <span className={styles.arrow}>›</span>}
        </React.Fragment>
      ))}
    </div>
  );
};

export default StatusPanel;
