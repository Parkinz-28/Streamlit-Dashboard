import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import useNewDataAvailableDialog from "./useNewDataAvailableDialog";
import Divider from "@mui/material/Divider";
import { Info } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import NewVersionPopup from "../../newVersionPopup/NewVersionPopup";
import { SnackBarView } from "components";
import React from 'react';

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "600px",
      height: "207px",
    },
  },
  dialogActions: {
    flex: "none !important",
    margin: "0 20px",
    padding: "20px 0",
    borderTop: "none",
  },
  dialogStyles: {
    display: "flex",
    alignItems: "center",
  },
  toggleStyle: {
    display: "flex",
    alignItems: "center",
    marginTop: "10px",
    paddingBottom: 12,
    "&.HvDialogContent-root": {
      paddingTop: 9,
    },
  },
  outputToggle: {
    marginRight: "10px",
    display: "flex",
  },
  publishPreliminary: {
    backgroundColor: theme.hv.palette.semantic.sema1,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
  },
  dialogSubTitle: {
    padding: "10px 20px 20px 30px",
    margin: "0px 20px 0px 20px",
  },
  overrideBtnStyle: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    color: theme.hv.palette.accent.acce2,
  },
}));

const NewDataAvailableDialogView = (props) => {
  const {
    onCloseClick,
    handleOverrideClick,
    handleVersionClick,
    openSnack,
    handleSnackClose,
    snackMessage,
    variant,
  } = useNewDataAvailableDialog(props);
  const styling = useStyles();
  const { t } = useTranslation();

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="dataAvailableDialog"
        open={props.openDialog}
        className={styling.dialogPopUp}
        onClose={onCloseClick}
      >
        <HvDialogTitle>
          <div className={styling.dialogStyles}>
            <Info />
            {t("NewDataAvailable")}
          </div>
        </HvDialogTitle>
        <HvDialogTitle className={styling.dialogSubTitle}>
          <HvTypography>{t("NewDataAvailableSubTitle")}</HvTypography>
        </HvDialogTitle>

        <Divider className={styling.divider}></Divider>
        <HvDialogActions className={styling.dialogActions}>
          <HvButton id="cancel" category="ghost" onClick={onCloseClick}>
            {t("Cancel")}
          </HvButton>
          <HvButton
            id="OverrideDataInThisVersion"
            className={styling.overrideBtnStyle}
            variant="primarySubtle"
            onClick={handleOverrideClick}
          >
            {t("OverrideDataInThisVersion")}
          </HvButton>
          {!props.isProjectArchived && (
            <HvButton
              onClick={() => {
                handleVersionClick();
              }}
            >
              {t("CreateNewVersion")}
            </HvButton>
          )}
        </HvDialogActions>
        <SnackBarView
          openSnack={openSnack}
          handleSnackClose={handleSnackClose}
          snackMessage={snackMessage}
          variant={variant}
        />
      </HvDialog>
      <NewVersionPopup />
    </>
  );
};

export default React.memo(NewDataAvailableDialogView);
