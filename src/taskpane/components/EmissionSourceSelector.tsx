import * as React from "react";
import { Checkbox, makeStyles, tokens } from "@fluentui/react-components";
import { EmissionSourceConfig } from "../models/types";

interface EmissionSourceSelectorProps {
  config: EmissionSourceConfig;
  onChange: (config: EmissionSourceConfig) => void;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  group: {
    paddingLeft: "8px",
    borderLeft: `3px solid ${tokens.colorBrandStroke1}`,
    marginBottom: "6px",
  },
  groupLabel: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: "2px",
  },
});

const EmissionSourceSelector: React.FC<EmissionSourceSelectorProps> = ({
  config,
  onChange,
}) => {
  const styles = useStyles();

  const toggle = (key: keyof EmissionSourceConfig) => {
    onChange({ ...config, [key]: !config[key] });
  };

  return (
    <div className={styles.container}>
      <div className={styles.group}>
        <div className={styles.groupLabel}>直接排放</div>
        <Checkbox
          label="燃料燃烧排放（煤、油、气等）"
          checked={config.fuelCombustion}
          onChange={() => toggle("fuelCombustion")}
        />
        <Checkbox
          label="六氟化硫(SF₆)逸散排放"
          checked={config.sf6Emission}
          onChange={() => toggle("sf6Emission")}
        />
      </div>

      <div className={styles.group}>
        <div className={styles.groupLabel}>间接排放</div>
        <Checkbox
          label="购入使用电力产生的排放"
          checked={config.purchasedElectricity}
          onChange={() => toggle("purchasedElectricity")}
        />
        <Checkbox
          label="购入使用热力产生的排放"
          checked={config.purchasedHeat}
          onChange={() => toggle("purchasedHeat")}
        />
      </div>

      <div className={styles.group}>
        <div className={styles.groupLabel}>其他排放（单独核算）</div>
        <Checkbox
          label="输配电损失引起的排放"
          checked={config.transmissionLoss}
          onChange={() => toggle("transmissionLoss")}
        />
      </div>
    </div>
  );
};

export default EmissionSourceSelector;
