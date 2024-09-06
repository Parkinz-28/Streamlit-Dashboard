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
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { DocExcel } from "@hitachivantara/uikit-react-icons";
import Divider from "@mui/material/Divider";

import useExportCanvas from "./useExportCanvas";
import { UNINITIALISED, AGGREGATOR } from "@core/constants";
import {HvCheckBoxWrapper} from "@core/controls/Wrappers";
import { AccessType, AccessData } from "@core/controlAccessIds";

const useStyles = makeStyles((theme) => ({
  typographyContainer: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 8
  },
  nodeLabel: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.02em",
    display: "flex",
    justifyContent: "space-between",
  },
  showCheckbox: {
    flex: 1,
    textAlign: "right",
  },
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "600px",
      overflowY: "hidden",
    },
  },
  dialogAction: {
    padding: 16,
  },
  dialogTitle: {
    paddingTop: 16,
  },
  loaderDisplay: {
    padding: "0 2px 0 2px"
  },
  containerStyle: {
    flex: "none",
    paddingBottom: 8,
    paddingTop: 16
  },
  showCheck: {
    textAlign: "right",
    flex: 4
  },
  aggregatorContainerStyle: {
    flex: "none",
    paddingBottom: 8
  },
  mainContainer:{
    overflowY: "overlay"
  },
  onlyAggregatorContainer:{
    flex: "none",
    paddingBottom: 8,
    paddingTop: 16
  },
  showSingleCheckbox: {
    textAlign: "right",
    paddingRight: 35,
    flex: 1
  },
  aggregatorItem: {
    display: 'flex' 
  },
  loadingStyle: {
    height: "250px"
  },
  selectSingleCheckbox: {
    "& .HvBaseCheckbox-root:hover":{
      backgroundColor : "unset"
    }
  }
}));
const ExportCanvas = (props) => {
  const {
    closeExportCanvas,
    handleCheckboxClick,
    isLoading,
    onExportClick,
    isCheckAll,
    handleSelectAll,
    selectedItems,
    nodeDetails,
    showAlertMsg,
    isIndeterminate,
    aggregatorCheckboxClick,
    selectedAggreItems,
    handleAggrgatorSelectAll,
    isAggregatorCheckAll,
    handleSingleSelect,
    isIndeterminateCheckAll,
    isTransposeChecked,
    handleTransposeClick,
    isAggregatorIndeterminate,
    isAggregatorCheckboxClick,
    workSpaceNodes
  } = useExportCanvas(props);
  const styling = useStyles();
  const { t } = useTranslation();
  const isWorkSpaceContainsAggIntOnly = workSpaceNodes?.filter(
    (item) =>
      item?.type === AGGREGATOR[0]
  ).length;

  const initialisedNodeCB = nodeDetails?.fn_get_saved_nodes_details?.map(item => item?.execution_status === UNINITIALISED).every(val => val === true);
  const displaySelectAllCheckbox = () => {
    return (
      <HvGrid
        item
        md={12}
        lg={12}
        xl={12}
        className={styling.selectAllCheckbox}
      >
        <HvCheckBoxWrapper
          accessId={AccessData.selectAllNode.accessId}
          accessType={AccessType.enablement}
          andAccess={initialisedNodeCB}
          indeterminate={isIndeterminate}
          label={t("SelectAllLabel")}
          checked={isCheckAll}
          onChange={handleSelectAll}
          id="select-all-node"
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
          label={t("Transpose")}
          indeterminate={isIndeterminateCheckAll}
          checked={isTransposeChecked}
          onChange={()=>handleTransposeClick()}
          disabled={isAggregatorCheckboxClick}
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
        <HvCheckBoxWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
          andAccess={!item?.selectedItem}
          checked={item.selected === true}
          onChange={(e)=>handleSingleSelect(e,item)}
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
        <HvCheckBoxWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
        indeterminate={isAggregatorIndeterminate}
          label={t("SelectAllLabel")}
          checked={isAggregatorCheckAll}
          onChange={handleAggrgatorSelectAll}
        />
      </HvGrid>
    );
  };
  return (
    <>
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
          <HvTypography variant="xxsTitle">{t("ExportCanvas")}</HvTypography>
        </HvDialogTitle>
        <Divider />
       { selectedAggreItems === undefined ? <HvLoading className={styling.loadingStyle} /> :
        <div className={styling.mainContainer}>
          {nodeDetails?.fn_get_saved_nodes_details.length === 0 || initialisedNodeCB === undefined ? '' :
            <HvDialogContent className={styling.containerStyle} disabled={nodeDetails?.fn_get_saved_nodes_details.length === 0}>
              <HvTypography
                variant="xxsTitle"
                className={styling.typographyContainer}
              >
                <div className={styling.nodeLabel}>{t("NodesTextLabel")}</div>
                <div className={styling.showCheckbox}>
                  {displaySelectAllCheckbox()}
                </div>
              </HvTypography>
              <>{showAlertMsg ? <HvWarningText isVisible={true}>{t("SelectAtLeastOneNode")}</HvWarningText> : null}</>
              {nodeDetails?.fn_get_saved_nodes_details?.slice().sort((e1, e2) => e1?.node_name?.trim().localeCompare(e2?.node_name, "en", { numeric: true })).map((item) => {
                return (
                  <div>
                    <HvCheckBoxWrapper accessId= {AccessData.selectionOfNode.accessId} accessType = {AccessType.enablement} andAccess= {item?.execution_status === UNINITIALISED}
                      checked={
                        item.execution_status === UNINITIALISED
                          ? false
                          : selectedItems?.map(i => i.taskInstanceId).includes(item?.task_instance_id)
                      }
                      value={item?.node_name}
                      onChange={(e) => handleCheckboxClick(e, item)}
                      label={item?.node_name}
                      id= "selection-of-node"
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
            <>{showAlertMsg && nodeDetails?.fn_get_saved_nodes_details.length === 0 ? <HvWarningText isVisible={true}>{t("SelectAtLeastOneNode")}</HvWarningText> : null}</>
            {selectedAggreItems !== undefined ? selectedAggreItems?.slice().sort((e1, e2) => e1?.aggregator_node_name?.trim().localeCompare(e2?.aggregator_node_name, "en", { numeric: true })).map((item) => {
              return (
                <div key={item.id} className={styling.aggregatorItem}>
                  <HvCheckBoxWrapper {...AccessData.inputPanelAccess} accessType={AccessType.enablement}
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
          <HvButton id="cancel" category="ghost" onClick={closeExportCanvas}>
            {t("Cancel")}
          </HvButton>
          <HvButton
            id="Export"
            category="primary"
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
            {isLoading ? t("Exporting") : t("Export")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default React.memo(ExportCanvas);
