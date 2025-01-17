import React, { useState } from "react";
import {
  HvPanel,
  theme,
} from "@hitachivantara/uikit-react-core";
import { useSelector } from "react-redux";
import Sidebar from "./components/Sidebar";
import ContentArea from "./components/ContentArea";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const styles = {
  container: css({
    display: "flex",
    height: "calc(100% - 52px)",
    padding: "initial",
  }),
};

function CtlGatorDataModel(props) {
  const { readOnly, pulledStatus, nodeType } = props;

  // Fetch column data from Redux store
  const gatorData = useSelector((state) => state.gatorStore.gatorRenderData);
  const columns = gatorData.columns || [];

  // Initialize state with the first column
  const [selectedColumn, setSelectedColumn] = useState(
    columns.length > 0 ? columns[0] : null
  );
  const [selectedColumnIndex, setSelectedColumnIndex] = useState(0);

  // Handle column selection from Sidebar
  const handleColumnSelect = (column, columnIndex) => {
    setSelectedColumn(column);
    setSelectedColumnIndex(columnIndex);
    console.log('Selected column and index passed to CtlGatorDataModel:', column, columnIndex);
  };

  return (
    <HvPanel className={styles.container}>
      <Sidebar selectedColumn={selectedColumn} onSelect={handleColumnSelect} />

      <ContentArea
        selectedColumn={selectedColumn}
        selectedColumnIndex={selectedColumnIndex}
        nodeType={nodeType}
        pulledStatus={pulledStatus}
        readOnly={readOnly}
      />
    </HvPanel>
  );
}

CtlGatorDataModel.propTypes = {
  readOnly: PropTypes.bool,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
  searchTerm: PropTypes.string,
};

export default React.memo(CtlGatorDataModel);
