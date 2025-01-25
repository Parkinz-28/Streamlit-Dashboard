import React from "react";
import { css } from "@emotion/css";
import CsvParameter from "./CsvParameter";
import PropTypes from "prop-types";
import { HvContainer, HvGrid } from "@hitachivantara/uikit-react-core";

const styles = {
  contentArea: css({
    flex: 1,
    padding: "2px 16px",
    overflowY: "auto",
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
    <HvContainer className={styles.contentArea}>
      <HvGrid container spacing={2}>
        {parameters.map((param, paramIndex) => (
          <HvGrid key={param.key} item xs={12} sm={6} md={4}>
            <CsvParameter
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
          </HvGrid>
        ))}
      </HvGrid>
    </HvContainer>
  );
};

ContentArea.propTypes = {
  parameters: PropTypes.object,
  selectedColumn: PropTypes.object,
  selectedColumnIndex: PropTypes.number,
  nodeType: PropTypes.string,
  pulledStatus: PropTypes.bool,
  readOnly: PropTypes.bool,
  onInputChange: PropTypes.func,
};

export default React.memo(ContentArea);
