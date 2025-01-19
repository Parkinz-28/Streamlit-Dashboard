import React, { useState } from "react";
import {
  HvPanel,
  HvVerticalNavigation,
  HvVerticalNavigationTree,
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
  navigationWidth: css({
   maxWidth: "200px",
   padding: "0px, 0px, 24px, 16px",
   gap: "24px",
   minHeight: "100vh",
   "& .HvVerticalNavigationTreeViewItem-selected>.HvVerticalNavigationTreeViewItem-content":{
       borderLeft:`2px solid ${theme.colors.secondary}`,
       backgroundColor: "white",
       fontWeight: "bold",
   },
   backgroundColor: "#F4F5F5",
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

  const transformedColumns = columns.map((col, index) => ({
    id: col.key,
    label: col.sourceDisplayName,
  }));



  // Handle column selection from HvVerticalNavigationTree

  const handleColumnSelect = (data) => {
   const selectedItem = columns.find((col) => col.key === data.id);
   if (selectedItem) {
     setSelectedColumn(selectedItem);
     setSelectedColumnIndex(transformedColumns.findIndex((item) => item.id === data.id));
     console.log('Selected column and index passed to CtlGatorDataModel:', selectedItem, data.id);
   }}

  return (
    <HvPanel className={styles.container}>
      <HvVerticalNavigation className={styles.navigationWidth}>
        <HvVerticalNavigationTree
          defaultExpanded
          selected={selectedColumn?.key}
          onChange={(event, data) => {handleColumnSelect(data)}}
          data={transformedColumns}
        />
      </HvVerticalNavigation>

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
