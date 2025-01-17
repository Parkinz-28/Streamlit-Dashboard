import React from "react";
import { useSelector } from "react-redux";
import { css } from "@emotion/css";
import CsvTable from "../CsvTable"; 

const styles = {
  contentArea: css({
    flex: 1,
    padding: "20px",
    overflowY: "auto",
  }),
  parameterTables: css({
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  }),
};

const ContentArea = ({
  selectedColumn,
  selectedColumnIndex,
  nodeType,
  pulledStatus,
  readOnly,
  onInputChange,
  
}) => {
  // Fetch parameters from Redux store
  const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
  const parameters = gatorData.parameters || [];

  return (
    <div className={styles.contentArea}>
      <div className={styles.parameterTables}>
        {parameters.map((param, paramIndex) => (
          <CsvTable
            key={param.key}
            param={param}
            columnKey={selectedColumn.key}
            nodeType={nodeType}
            pulledStatus={pulledStatus}
            readOnly={readOnly}
            onInputChange={onInputChange}
            column={selectedColumn}
            cellKey={`${selectedColumn.key}.${param.key}`}
            paramIndex={paramIndex}
            columnIndex={selectedColumnIndex}
        />
        ))}
      </div>
    </div>
  );
};

export default React.memo(ContentArea);
