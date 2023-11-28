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
import { UNINITIALISED } from "@core/constants";

const useStyles = makeStyles((theme) => ({
  typographyContainer: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  nodeLabel: {
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: "20px",
    letterSpacing: "0.02em",
    margin: "10px 0 15px 0px",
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
      height: "600px",
    },
  },
  dialogAction: {
    margin: "0 20px",
    padding: "20px 0",
  },
  dialogTitle: {
    paddingTop: "20px",
  },
  loaderDisplay: {
    padding: "0 2px 0 2px"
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
    showAlertMsg
  } = useExportCanvas(props);
  const styling = useStyles();
  const { t } = useTranslation();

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
        <HvCheckBox
          label={t("SelectAllLabel")}
          checked={isCheckAll}
          onChange={handleSelectAll}
          disabled={initialisedNodeCB}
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
        >
          <HvTypography variant="xxsTitle">{t("ExportCanvas")}</HvTypography>
        </HvDialogTitle>
        <Divider />

        <HvDialogContent>
          <HvTypography
            variant="xxsTitle"
            className={styling.typographyContainer}
          >
            <div className={styling.nodeLabel}>{t("NodesTextLabel")}</div>
            <div className={styling.showCheckbox}>
              {displaySelectAllCheckbox()}
            </div>
          </HvTypography>
          <>{showAlertMsg ? <HvWarningText isVisible={true}>{t("SELECTATLEASTONENODE")}</HvWarningText> : null}</>
          {nodeDetails?.fn_get_saved_nodes_details?.slice().sort((e1, e2) => e1?.node_name.trim().localeCompare(e2?.node_name, "en", { numeric: true })).map((item) => {
            return (
              <div>
                <HvCheckBox
                  checked={
                    item.execution_status === UNINITIALISED
                      ? false
                      : selectedItems?.map(i => i.taskInstanceId).includes(item?.task_instance_id)
                  }
                  value={item?.node_name}
                  onChange={(e) => handleCheckboxClick(e, item)}
                  label={item?.node_name}
                  disabled={item?.execution_status === UNINITIALISED}
                />
              </div>
            );
          })}
        </HvDialogContent>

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
            disabled={initialisedNodeCB}
          >
            {isLoading ? t("EXPORTING") : t("Export")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default ExportCanvas;
