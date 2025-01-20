import React, { useState } from "react";
import { css } from "@emotion/css";
import CsvTable from "./CsvTable";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { theme } from "@hitachivantara/uikit-react-core";
import GatorTableCell from "../../gatorDataModel/components/GatorTableCell";
import { useSelector } from "react-redux";

const styles = {
  parameterTable: css({
    padding: "8px",
    marginBottom: "16px",
    backgroundColor: theme.colors.atmo1,
  }),
  parameterHeader: css({
    fontWeight: "bold",
    marginBottom: "8px",
    fontSize: "14px",
    color: theme.colors.secondary,
  }),
  tableRow: css({ // Check if this is required later
    display: "flex",
    flexDirection: "row",
    border: "1px solid #ccc",
    borderRadius: "6px",
    alignItems: "center",
    marginBottom: "8px",
  }),
};

const CsvParameter = ({
  param,
  nodeType,
  pulledStatus,
  readOnly,
  column,
  cellKey,
  paramIndex,
  columnIndex,
}) => {

  // Access the Redux store to get updated values
  const gatorDataValues = useSelector((state) => state.gatorStore.gatorDataValues);
  // Get the specific value for this 
  const groupKey = `${column.key}.${param.key}`;
  const tableData = gatorDataValues[cellKey]?.value || ""; //

  return (
    <div className={styles.parameterTable}>
      <HvTypography className={styles.parameterHeader}>
        {param.targetDisplayName}
      </HvTypography>
     
      <div className={styles.tableRow}>
        <GatorTableCell 
          key={`${column.key}.${param.key}`} 
          cellKey={cellKey}
          param={param}
          column={column}
          paramIndex={paramIndex}
          columnIndex={columnIndex}
          nodeType={nodeType}
          pulledStatus={pulledStatus}
          readOnly={readOnly}
        />
      </div>

      <CsvTable tableData={tableData} />
    </div>
  );
};

export default CsvParameter;