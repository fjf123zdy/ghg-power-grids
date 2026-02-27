import * as React from "react";
import {
  makeStyles,
  tokens,
  Tab,
  TabList,
  SelectTabEvent,
  SelectTabData,
} from "@fluentui/react-components";
import {
  Info24Regular,
  TableSimple24Regular,
  Edit24Regular,
  DocumentBulletList24Regular,
} from "@fluentui/react-icons";
import { BasicInfo, EmissionSourceConfig } from "../models/types";
import { DEFAULT_GRID_EMISSION_FACTOR, DEFAULT_HEAT_EMISSION_FACTOR } from "../utils/constants";
import BasicInfoForm from "./BasicInfoForm";
import TableGenerator from "./TableGenerator";
import DataEntryPanel from "./DataEntryPanel";
import ReportGenerator from "./ReportGenerator";
import StatusPanel from "./StatusPanel";

interface AppProps {
  title: string;
}

const useStyles = makeStyles({
  root: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: tokens.colorNeutralBackground1,
  },
  header: {
    padding: "12px 16px",
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    textAlign: "center",
  },
  headerTitle: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    margin: "0",
  },
  headerSubtitle: {
    fontSize: tokens.fontSizeBase200,
    opacity: 0.85,
    marginTop: "2px",
  },
  tabList: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  content: {
    flex: 1,
    overflowY: "auto",
  },
  footer: {
    padding: "6px 16px",
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    textAlign: "center",
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
  },
});

const defaultSources: EmissionSourceConfig = {
  fuelCombustion: true,
  sf6Emission: true,
  purchasedElectricity: true,
  purchasedHeat: true,
  transmissionLoss: true,
};

const defaultInfo: BasicInfo = {
  companyName: "",
  accountingYear: "",
  gridEmissionFactor: DEFAULT_GRID_EMISSION_FACTOR,
  heatEmissionFactor: DEFAULT_HEAT_EMISSION_FACTOR,
  enabledSources: defaultSources,
};

type TabValue = "info" | "tables" | "data" | "report";

const App: React.FC<AppProps> = (_props: AppProps) => {
  const styles = useStyles();
  const [selectedTab, setSelectedTab] = React.useState<TabValue>("info");
  const [info, setInfo] = React.useState<BasicInfo>(defaultInfo);
  const [tablesGenerated, setTablesGenerated] = React.useState(false);

  const onTabSelect = (_event: SelectTabEvent, data: SelectTabData) => {
    setSelectedTab(data.value as TabValue);
  };

  const tabIndex = { info: 0, tables: 1, data: 2, report: 3 };

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <h1 className={styles.headerTitle}>电网企业温室气体排放核算</h1>
        <div className={styles.headerSubtitle}>DL/T 2726 — 2023</div>
      </div>

      <StatusPanel
        currentStep={tabIndex[selectedTab]}
        tablesGenerated={tablesGenerated}
      />

      <TabList
        className={styles.tabList}
        selectedValue={selectedTab}
        onTabSelect={onTabSelect}
        size="small"
      >
        <Tab value="info" icon={<Info24Regular />}>
          基础信息
        </Tab>
        <Tab value="tables" icon={<TableSimple24Regular />}>
          生成表格
        </Tab>
        <Tab value="data" icon={<Edit24Regular />} disabled={!tablesGenerated}>
          数据录入
        </Tab>
        <Tab value="report" icon={<DocumentBulletList24Regular />} disabled={!tablesGenerated}>
          生成报告
        </Tab>
      </TabList>

      <div className={styles.content}>
        {selectedTab === "info" && (
          <BasicInfoForm info={info} onChange={setInfo} />
        )}
        {selectedTab === "tables" && (
          <TableGenerator
            info={info}
            onGenerated={() => {
              setTablesGenerated(true);
              setSelectedTab("data");
            }}
          />
        )}
        {selectedTab === "data" && <DataEntryPanel info={info} />}
        {selectedTab === "report" && <ReportGenerator />}
      </div>

      <div className={styles.footer}>
        依据标准：DL/T 2726 — 2023 电网企业温室气体排放核算指南
      </div>
    </div>
  );
};

export default App;
