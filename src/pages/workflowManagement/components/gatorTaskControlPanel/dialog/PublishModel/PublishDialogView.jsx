import React from 'react';
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvSwitch,
  HvTextArea,
  HvDialogContent,
} from "@hitachivantara/uikit-react-core";
import Divider from "@mui/material/Divider";
import { Deploy } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";

import usePublishDialog from "./usePublishDialog";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "700px",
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
  outputStatus:{
    display: "flex",
    alignItems: "center",
    marginTop: 10,
    paddingBottom: 12,
    "&.HvDialogContent-root": {
      paddingTop: 9,
    },
  },
  outputStatusTextColor:{
    color: theme.hv.palette.semantic.sema1,
    fontWeight: 600,
    fontSize: 10,
    textTransform: "uppercase"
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
    "&:active": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
    "&:focus": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    },
  },
  textArea:{
    "& .HvBaseInput-inputRootFocused":{
      border:"none",
      outline:"none",
      boxShadow:"none",
    }
  }
}));

const PublishDialogView = (props) => {
  const {
    onPublishCloseClick,
    handleSwitch,
    getReleaseNotes,
    control,
    onSubmit,
    parseStatusMessage,
    parseStatus,
    handleSubmit,
    openConfirmationDialog,
    setOpenConfirmationDialog,
    onConfirmationClick,
    publishApproveToggle,
    isPublished,
    releasedNotes,
    outputStatus,
    isEyeCanvasPublished
  } = usePublishDialog(props);
  const styling = useStyles();
  const { t } = useTranslation();

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="publishDialog"
        open={props.openPublishDialog}
        className={styling.dialogPopUp}
        onClose={onPublishCloseClick}
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          mode="onBlur"
          autoComplete="off"
        >
          <HvDialogTitle>
            <div id={"publish-dialog"} className={styling.dialogStyles}>
              <Deploy />
              { !isPublished ?  t("Publish") : t("Published") }
            </div>
          </HvDialogTitle>

          <Divider className={styling.divider}></Divider>
          <HvDialogContent>
            { !isPublished || (isEyeCanvasPublished === true) ?
              <div className={styling.toggleStyle}>
              <HvSwitch
                id= {"result-switchToggel"}
                className={styling.outputToggle}
                onChange={handleSwitch}
              />
              <HvTypography id={"result-approved"}>{t("ResultApprove")}</HvTypography>
            </div> :
            <div className={styling.outputStatus}>
              <HvTypography id={"output-status"} classes={{root: styling.outputStatusTextColor}}>{t("Result") +" " + outputStatus}</HvTypography>
            </div>
            }
            <Controller
              name={"releaseNotes"}
              control={control}
              render={({ field: { name } }) => (
                <HvTextArea
                  hideCounter
                  blockMax
                  className={styling.textArea}
                  defaultValue={isEyeCanvasPublished === true ? '' : releasedNotes}
                  onBlur={(e) => getReleaseNotes(e)}
                  readOnly = {isPublished && isEyeCanvasPublished !== true}
                  label={t("ReleaseNotes")}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  placeholder={t("DescriptionAreaPlaceHolder")}
                  rows={4}
                />
              )}
            />
          </HvDialogContent>
          <Divider className={styling.divider}></Divider>
          { !isPublished || (isEyeCanvasPublished === true) ?
            <HvDialogActions className={styling.dialogActions}>
            <HvButton
              id="cancel"
              category="ghost"
              onClick={onPublishCloseClick}
            >
              {t("Cancel")}
            </HvButton>
            <HvButton
              id="Submit"
              type="submit"
              className={styling.publishPreliminary}
              category="primary"
            >
              <Deploy color={"atmo1"} />
              {!publishApproveToggle
                ? t("PublishPreliminary")
                : t("publishApproved")}
            </HvButton>
          </HvDialogActions>
          : ''
          }
        </form>
      </HvDialog>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          onConfirmation={onConfirmationClick}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setOpenConfirmationDialog}
          messageId={t("OnCancelConfimationMessage")}
        />
      )}
    </>
  );
};

export default React.memo(PublishDialogView);
