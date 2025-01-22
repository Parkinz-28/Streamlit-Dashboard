import React from "react";
import { css } from "@emotion/css";
import CsvParameter from "./CsvParameter"; 
import PropTypes from "prop-types";

const styles = {
  contentArea: css({
    flex: 1,
    padding: "2px 16px",
    overflowY: "auto",
  }),
  parameterTables: css({
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  }),
};

const ContentArea = ({
  parameters, // filtered parameters
  selectedColumn,
  selectedColumnIndex,
  nodeType,
  pulledStatus,
  readOnly,
  onInputChange,
}) => {
  return (
    <div className={styles.contentArea}>
      <div className={styles.parameterTables}>
        {parameters.map((param, paramIndex) => (
          <CsvParameter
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

ContentArea.propTypes = {
  parameters: PropTypes.object.isRequired,
  selectedColumn: PropTypes.object.isRequired,
  selectedColumnIndex: PropTypes.number.isRequired,
  nodeType: PropTypes.string.isRequired,
  pulledStatus: PropTypes.bool,
  readOnly: PropTypes.bool,
  onInputChange: PropTypes.func,
};

export default React.memo(ContentArea);
