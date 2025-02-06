import React from "react";
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  HvLoading,
  HvGrid,
  HvCheckBox,
  HvWarningText
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { DocExcel } from "@hitachivantara/uikit-react-icons";

import useExportCanvas from "./useExportCanvas";
import { UNINITIALISED, AGGREGATOR } from "@core/constants";
import { css } from "@emotion/css";

const styles ={
  typographyContainer: css({
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 8
  }),
  nodeLabel: css({
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.02em",
    display: "flex",
    justifyContent: "space-between",
  }),
  showCheckbox: css({
    flex: 1,
    textAlign: "right",
  }),
  dialogPopUp: css({
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "600px",
      overflowY: "hidden",
    },
    "& .HvDialog-closeButton": {
      display : "none" ,
    },
  }),
  dialogAction: ({
    padding: 16,
  }),
  dialogTitle: css({
    paddingTop: 16,
  }),
  loaderDisplay: css({
    padding: "0 2px 0 2px"
  }),
  containerStyle: css({
    flex: "none",
    paddingBottom: 8
  }),
  showCheck:css( {
    textAlign: "right",
    flex: 4
  }),
  aggregatorContainerStyle: css({
    flex: "none",
    paddingBottom: 8
  }),
  mainContainer:css({
    overflowY: "overlay"
  }),
  onlyAggregatorContainer:css({
    flex: "none",
    paddingBottom: 8,
    paddingTop: 16
  }),
  showSingleCheckbox: css({
    textAlign: "right",
    paddingRight: 35,
    flex: 1
  }),
  aggregatorItem: css({
    display: 'flex' 
  }),
  loadingStyle: css({
    height: "250px"
  }),
  selectSingleCheckbox: css({
    "& .HvBaseCheckbox-root:hover":{
      backgroundColor : "unset"
    }
  }),
};
const ExportCanvas = (props) => {
  const {
    closeExportCanvas,
    handleCheckboxClick,
    isLoading,
    onExportClick,
    handleNodeSelectAll,
    selectedNodeItems,
    nodeDetails,
    showAlertMsg,
    aggregatorCheckboxClick,
    aggregatorItems,
    handleAggrgatorSelectAll,
    handleSingleSelect,
    handleTransposeClick,
    workSpaceNodes,
  } = useExportCanvas(props);
  const styling = styles;
  const { t } = useTranslation();
  const isWorkSpaceContainsAggIntOnly = workSpaceNodes?.filter(
    (item) =>
      item?.type === AGGREGATOR[0]
  ).length;

  const initialisedNodeCB = nodeDetails?.fn_get_saved_nodes_details?.map(item => item?.execution_status === UNINITIALISED).every(val => val === true);
  const nodeItemslength = nodeDetails?.fn_get_saved_nodes_details?.filter(item => (!item?.task?.additional_configuration?.IsFileProcessor && item?.execution_status != UNINITIALISED))?.length;  
  const selectedAggregatorCount = aggregatorItems?.filter(item => item?.selectedItem)?.length;
  const selectedTransposeCount = aggregatorItems?.filter(item => item?.selected)?.length;
  const displaySelectAllCheckbox = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectAllCheckbox}
      >
        <HvCheckBox
          indeterminate={selectedNodeItems?.length > 0 && selectedNodeItems?.length < nodeItemslength}
          label={t("Global.SelectAllLabel")}
          checked={selectedNodeItems?.length === nodeItemslength}
          onChange={handleNodeSelectAll}
          disabled={initialisedNodeCB}
          id = "select-all-node"
        />
      </HvGrid>
    );
  };
  const displayTransposeCheckbox = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectAllCheckbox}
      >
        <HvCheckBox
          label={t("Export.Transpose")}
          indeterminate={selectedTransposeCount > 0 && selectedTransposeCount !== selectedAggregatorCount}
          checked={selectedTransposeCount > 0 && selectedTransposeCount === selectedAggregatorCount}
          onChange={()=>handleTransposeClick()}
          disabled={selectedAggregatorCount === 0}
        />
      </HvGrid>
    )
  }
  const displaySingleCheckbox = (item) => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectSingleCheckbox}
      >
        <HvCheckBox
          checked={item.selected === true}
          onChange={(e)=>handleSingleSelect(e,item)}
          disabled={!item?.selectedItem}
        />
      </HvGrid>
    );
  };
  const aggregatorSelectAllCheckbox = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectAllCheckbox}
      >
        <HvCheckBox
          indeterminate={selectedAggregatorCount > 0 && selectedAggregatorCount !== aggregatorItems?.length}
          label={t("Global.SelectAllLabel")}
          checked={selectedAggregatorCount === aggregatorItems?.length}
          onChange={handleAggrgatorSelectAll}
        />
      </HvGrid>
    );
  };
  return (
      <HvDialog
        disableBackdropClick
        id="downloadCanvasDialog"
        open={props.openDialog}
        className={styling.dialogPopUp}
        onClose={closeExportCanvas}
      >
        <HvDialogTitle
          customIcon={<DocExcel />}
          className={styling.dialogTitle}
          disabled={nodeDetails === undefined}
        >
          {t("WorkSpace.ExportCanvas")}
        </HvDialogTitle>
       { aggregatorItems === undefined ? <HvLoading className={styling.loadingStyle} /> :
        <div className={styling.mainContainer}>
          {nodeDetails?.fn_get_saved_nodes_details.length === 0 || initialisedNodeCB === undefined ? '' :
            <HvDialogContent className={styling.containerStyle} disabled={nodeDetails?.fn_get_saved_nodes_details.length === 0}>
              <HvTypography
                variant="xxsTitle"
                className={styling.typographyContainer}
              >
                <div className={styling.nodeLabel}>{t("Export.NodesTextLabel")}</div>
                <div className={styling.showCheckbox}>
                  {displaySelectAllCheckbox()}
                </div>
              </HvTypography>
              <>{showAlertMsg ? <HvWarningText isVisible={true}>{t("Export.SelectAtLeastOneNode")}</HvWarningText> : null}</>
              {nodeDetails?.fn_get_saved_nodes_details?.slice().sort((e1, e2) => e1?.node_name?.trim().localeCompare(e2?.node_name, "en", { numeric: true })).map((item) => {
                const isCheckedAndDisabled = item?.execution_status === UNINITIALISED || item?.task?.additional_configuration?.IsFileProcessor;
                return (
                  <div>
                    <HvCheckBox
                      checked={
                        isCheckedAndDisabled
                          ? false
                          : selectedNodeItems?.map(i => i.taskInstanceId).includes(item?.task_instance_id)
                      }
                      value={item?.node_name}
                      onChange={(e) => handleCheckboxClick(e, item)}
                      label={item?.node_name}
                      disabled={isCheckedAndDisabled}
                      id={`selection-of-node-${item?.task_instance_id}`}
                    />
                  </div>
                );
              })}
            </HvDialogContent>}
          { isWorkSpaceContainsAggIntOnly === 0 ? " " :
          <HvDialogContent className={`${nodeDetails?.fn_get_saved_nodes_details.length === 0 ? styling.onlyAggregatorContainer : styling.aggregatorContainerStyle}`}>
            <HvTypography
              variant="xxsTitle"
              className={styling.typographyContainer}
            >
              <div className={styling.nodeLabel}>{t("Aggregator Nodes")}</div>
              <div className={styling.showCheck}>
                {aggregatorSelectAllCheckbox()}
              </div>
              <div className={styling.showCheckbox}>
                {displayTransposeCheckbox()}
              </div>
            </HvTypography>
            <>
            {showAlertMsg && nodeDetails?.fn_get_saved_nodes_details.length === 0 ? <HvWarningText isVisible={true}>{t("Export.SelectAtLeastOneNode")}</HvWarningText> : null}</>
            {aggregatorItems !== undefined ? aggregatorItems?.slice().sort((e1, e2) => e1?.aggregator_node_name?.trim().localeCompare(e2?.aggregator_node_name, "en", { numeric: true })).map((item) => {
              return (
                <div key={item.id} className={styling.aggregatorItem}>
                  <HvCheckBox
                    checked={item.selectedItem === true}
                    value={item.aggregator_node_name}
                    onChange={(e) => aggregatorCheckboxClick(e, item)}
                    label={item.aggregator_node_name}
                  />
                  <div className={styling.showSingleCheckbox}>
                    {displaySingleCheckbox(item)}
                  </div>
                </div>
              );
            }) : ""}
          </HvDialogContent>}
        </div>}
        <HvDialogActions className={styling.dialogAction}>
          <HvButton id="cancel" variant="secondaryGhost" onClick={closeExportCanvas}>
            {t("Buttons.Cancel")}
          </HvButton>
          <HvButton
            id="Export"
            variant="primary"
            onClick={onExportClick}
            startIcon={
              isLoading && (
                <HvLoading
                  small
                  color="white"
                  className={styling.loaderDisplay}
                ></HvLoading>
              )
            }
          >
            {isLoading ? t("Buttons.Exporting") : t("Buttons.Export")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
  );
};

export default React.memo(ExportCanvas);
