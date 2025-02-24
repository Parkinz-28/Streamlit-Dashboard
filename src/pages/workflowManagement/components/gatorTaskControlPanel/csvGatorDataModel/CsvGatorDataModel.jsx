import React from "react";
import {
  HvPanel,
  HvLoading,
  HvEmptyState,
  HvVerticalNavigation,
  HvVerticalNavigationTree,
} from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import ContentArea from "./components/ContentArea";
import PropTypes from "prop-types";
import { css } from "@emotion/css";
import { useCsvGatorDataModel } from "./useCsvGatorDataModel";
import CsvColumnLabel from "./components/CsvColumnLabel";

const styles = {
  container: css({
    display: "flex",
    maxHeight: "calc(100% - 52px)",
    padding: "initial",
    overflowY: "auto"
  }),
  inputOutputContainer: css({
    flex: 1,
    overflowY: "auto",
    maxHeight: "100vh"
  }),
  loading: css({
    height: "100%",
  }),
  navigationWidth: css({
    minWidth: "240px",
    width: "15%",
    "& .HvVerticalNavigationTreeViewItem-label > .HvOverflowTooltip-tooltipAnchor": {
      width: "100%",
    },
  }),
};

function CsvGatorDataModel({ readOnly, pulledStatus, nodeType, searchTerm, handleAutoBindResponse }) {
  const {
    t,
    selectedColumn,
    selectedColumnIndex,
    handleColumnSelect,
    filteredParams,
    transformedColumns,
    parameters,
  } = useCsvGatorDataModel({ readOnly, pulledStatus, nodeType, searchTerm });

  const renderContentArea = () => (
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
      {/* Navigation for selecting columns */}
      <HvVerticalNavigation className={styles.navigationWidth}>
        <HvVerticalNavigationTree
          defaultExpanded
          selected={selectedColumn?.key}
          onChange={(event, data) => {
            handleColumnSelect(data);
          }}
          data={transformedColumns.map((column) => ({
            ...column,
            label: (
              <CsvColumnLabel
                column={column}
                readOnly={readOnly}
                handleAutoBindResponse={handleAutoBindResponse}
              />
            ),
          }))}
        />
      </HvVerticalNavigation>

      <div className={styles.inputOutputContainer}>
        {/* Show content area if parameters are available */}
        {filteredParams.length > 0 && renderContentArea()}

        {/* Show empty message when no parameters match search */}
        {filteredParams.length === 0 && parameters && searchTerm && (
          <HvEmptyState title={t("NoParameterFound")} icon={<Info />} />
        )}

        {/* Show loader when parameters are unavailable */}
        {filteredParams.length === 0 && !parameters && (
          <HvLoading className={styles.loading} />
        )}
      </div>
    </HvPanel>
  );
}

CsvGatorDataModel.propTypes = {
  readOnly: PropTypes.bool,
  pulledStatus: PropTypes.string,
  nodeType: PropTypes.string,
  searchTerm: PropTypes.string,
  handleAutoBindResponse: PropTypes.func,
};

export default React.memo(CsvGatorDataModel);
