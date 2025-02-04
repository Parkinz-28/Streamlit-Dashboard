import React from "react";
import {
  HvPanel,
  HvLoading,
  HvEmptyState,
  HvVerticalNavigation,
  HvVerticalNavigationTree,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Info } from "@hitachivantara/uikit-react-icons";
import ContentArea from "./components/ContentArea";
import PropTypes from "prop-types";
import { css } from "@emotion/css";
import { useCsvGatorDataModel } from "./useCsvGatorDataModel";
import { ICONS } from "@assets/icons/icons";
import { HvButtonWrapper } from "@core/controls/Wrappers";
import { displayAutoBind } from "@components/dataModel/autoBind/store/autoBindSlice";
import { useDispatch } from "react-redux";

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
  columnButtonWrapper: css({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 0 0 8px",
  }),
  columnLabel: css({
    textOverflow: "ellipsis",
    overflow: "hidden",
    width: "200px"
  }),
  autoBindIcon: css({
    width: "32px",
    height: "32px",
    cursor: "pointer",
  }),
  bindingBtn: css({
    minWidth: "32px",
    padding: "0px",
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

  const dispatch = useDispatch();

  const autoBindClickHandler = (column) => {
    dispatch(displayAutoBind({ includeAutoSaveDraft: false, selectedTargetColumn: column?.sourceDisplayName, callBackFunc: handleAutoBindResponse }));
  }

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
              <div className={styles.columnButtonWrapper}>
                <HvTypography className={styles.columnLabel}>{column.label}</HvTypography>
                {!readOnly && (
                  <HvButtonWrapper
                    variant="secondaryGhost"
                    onClick={() => autoBindClickHandler(column)}
                    className={styles.bindingBtn}
                  >
                    <img
                      alt="Auto-bind"
                      src={ICONS.AUTOBIND}
                      className={styles.autoBindIcon}
                    />
                  </HvButtonWrapper>
                )}
              </div>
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
