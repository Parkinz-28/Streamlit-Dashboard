import React, { useState } from "react";
import { css } from "@emotion/css";
import TableOutput from "./TableOutput";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { theme } from "@hitachivantara/uikit-react-core";
import InputCellRender from "../../gatorDataModel/components/InputCellRender";
import GatorTableCell from "../../gatorDataModel/components/GatorTableCell";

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
    alignItems: "center",
    marginBottom: "8px",
  }),
};

const CsvTable = ({
  param,
  nodeType,
  pulledStatus,
  readOnly,
  column,
  cellKey,
  paramIndex,
  columnIndex,
}) => {
  const [tableData, setTableData] = useState("");

  const handleInputChange = (event) => {
    const { value } = event.target;

    // Update the inputValues state
    setTableData((prevValues) => {
      const updatedValues = [...prevValues];
      updatedValues[paramIndex] = { column, value };
      return updatedValues;
    });
  };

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

      <TableOutput tableData={tableData} />
    </div>
  );
};

export default CsvTable;