import React from "react";
import { css } from "@emotion/css";
import CsvParameter from "./CsvParameter";
import PropTypes from "prop-types";
import { HvContainer, HvGrid } from "@hitachivantara/uikit-react-core";
import { CONTROL_PANEL_ID } from "@core/constants";

const styles = {
  contentArea: css({
    flex: 1,
    padding: "16px",
    overflowY: "auto",
  }),
  gridContainer: css({
    maxWidth: "1200px",
  }),
  gridItem: css({
    width: "376px",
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
    <HvContainer className={styles.contentArea} disableGutters id={CONTROL_PANEL_ID}>
      <HvGrid container className={styles.gridContainer} spacing={2}>
        {parameters.map((param, paramIndex) => (
          <HvGrid key={param.key} item className={styles.gridItem}>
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
