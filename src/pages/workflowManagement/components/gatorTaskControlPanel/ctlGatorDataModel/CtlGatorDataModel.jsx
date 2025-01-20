import React from "react";
import {
  HvPanel,
  theme,
  HvLoading,
  HvEmptyState,
  HvVerticalNavigation,
  HvVerticalNavigationTree,
} from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import Sidebar from "./components/Sidebar";
import ContentArea from "./components/ContentArea";
import PropTypes from "prop-types";
import { css } from "@emotion/css";
import { useCtlGatorDataModel } from "./useCtlGatorDataModel";

const styles = {
  container: css({
    display: "flex",
    maxHeight: "calc(100% - 52px)",
    padding: "initial",
    overflowY: "auto"
  }),
  inputOutputContainer: css({
    marginTop: "5px",
    flex: 1,
    overflowY: "auto",
    maxHeight: "100vh"
  }),
  loading: css({
    height: "100%",
  }),
  navigationWidth: css({
    maxWidth: "25%",
    padding: "0px, 0px, 24px, 16px",
    gap: "24px",
    overflowY: "auto",
    maxHeight: "100vh",
     "& .HvVerticalNavigationTreeViewItem-selected>.HvVerticalNavigationTreeViewItem-content":{
      position: 'relative',
      borderRadius: '6px',
      backgroundColor: 'white',
      fontWeight: 'bold',
      borderLeft: 'none',
      '&::before': {
        content: "''",
        position: 'absolute',
        left: '0',
        top: '0',
        bottom: '0',
        width: '3px',
        backgroundColor: theme.colors.secondary,
        borderRadius: '0', // No rounding
      }
    },
    backgroundColor: "#F4F5F5",
    }),
};

function CtlGatorDataModel(props) {
  const {
    t,
    selectedColumn,
    selectedColumnIndex,
    handleColumnSelect,
    filteredParams,
    transformedColumns,
    parameters,
    searchTerm,
    readOnly,
    pulledStatus,
    nodeType,
  } = useCtlGatorDataModel(props);

  const getContentArea = () => (
    <ContentArea
      parameters={filteredParams} // Passing filtered parameters
      selectedColumn={selectedColumn}
      selectedColumnIndex={selectedColumnIndex}
      nodeType={nodeType}
      pulledStatus={pulledStatus}
      readOnly={readOnly}
    />
  );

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

      <div className={styles.inputOutputContainer}>
        {filteredParams.length > 0 && getContentArea()}

        {filteredParams.length === 0 && parameters && searchTerm && (
          <HvEmptyState title={t("NoParameterFound")} icon={<Info />} />
        )}

        {filteredParams.length === 0 && !parameters && (
          <HvLoading className={styles.loading} />
        )}
      </div>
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
