import React from 'react';
import {
  HvDialog,
  HvDialogActions,
  HvButton,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  theme,
} from "@hitachivantara/uikit-react-core";
import Divider from "@mui/material/Divider";
import { Deploy } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";
import usePublishDialog from "./usePublishDialog";
import { HvTextAreaWrapper, HvSwitchWrapper, HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { css } from '@emotion/css';

const styles = {
  dialogPopUp: css({
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: "700px",
    },
  }),
  closeButton: css({
      "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
  dialogActions: css({
    flex: "none !important",
    margin: "0 20px",
    padding: "20px 0",
    borderTop: "none",
  }),
  dialogStyles: css({
    display: "flex",
    alignItems: "center",
    marginLeft: "-7px"
  }),
  toggleStyle: css({
    display: "flex",
    alignItems: "center",
    paddingBottom: 12,
    "&.HvDialogContent-root": {
      paddingTop: 9,
    },
  }),
  outputStatus:css({
    display: "flex",
    alignItems: "center",
    marginTop: 10,
    paddingBottom: 12,
    "&.HvDialogContent-root": {
      paddingTop: 9,
    },
  }),
  outputStatusTextColor:css({
    color: theme.colors.positive,
    fontWeight: 600,
    fontSize: 10,
    textTransform: "uppercase"
  }),
  outputToggle: css({
    marginRight: "10px",
    display: "flex",
  }),
  textArea:css({
    "& .HvBaseInput-inputRootFocused":{
      border:"none",
      outline:"none",
      boxShadow:"none",
    },
    "& .HvBaseInput-readOnly .HvBaseInput-inputRootMultiline .HvBaseInput-input": {
      padding: 0
    }
  })
};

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
    publishApproveToggle,
    isPublished,
    releasedNotes,
    outputStatus,
    isEyeCanvasPublished
  } = usePublishDialog(props);
  const styling = styles;
  const { t } = useTranslation();

  return (
    <HvDialog
      disableBackdropClick
      id="publishDialog"
      open={props.openPublishDialog}
      className={`${styling.dialogPopUp} ${!isPublished? styling.closeButton:""}`}
      onClose={onPublishCloseClick}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        mode="onBlur"
        autoComplete="off"
      >
        <HvDialogTitle className={styling.dialogStyles} customIcon ={<Deploy />}>
          {!isPublished ? t("WorkSpace.Publish") : t("WorkSpace.Published")}
        </HvDialogTitle>

        <HvDialogContent>
          {!isPublished || (isEyeCanvasPublished === true) ?
            <div className={styling.toggleStyle}>
              <HvSwitchWrapper 
                accessId={AccessData.resultSwitchToggle.accessId}
                id={"result-switchToggle"}
                className={styling.outputToggle}
                onChange={handleSwitch}
              />
              <HvTypography id={"result-approved"}>{t("WorkSpace.ResultApprove")}</HvTypography>
            </div> :
            <div className={styling.outputStatus}>
              <HvTypography id={"output-status"} classes={{ root: styling.outputStatusTextColor }}>{t("Global.Result") + " " + outputStatus}</HvTypography>
            </div>
          }
          <Controller
            name={"releaseNotes"}
            control={control}
            render={({ field: { name } }) => (
              <HvTextAreaWrapper 
                accessId= {AccessData.publishNotes.accessId} 
                accessType= {AccessType.readOnly}
                andAccess= {isPublished && !isEyeCanvasPublished}
                hideCounter
                blockMax
                className={styling.textArea}
                defaultValue={isEyeCanvasPublished === true ? '' : releasedNotes?.trim()}
                onBlur={(e) => getReleaseNotes(e)}
                label={t("Global.ReleaseNotes")}
                status={parseStatus(name)}
                statusMessage={parseStatusMessage(name)}
                placeholder={t("Placeholders.DescriptionAreaPlaceHolder")}
                rows={4}
                id = "publish-notes"
              />
            )}
          />
        </HvDialogContent>
        <Divider className={styling.divider}></Divider>
        {!isPublished || (isEyeCanvasPublished === true) ?
          <HvDialogActions className={styling.dialogActions}>
            <HvButton
              id="cancel"
              variant="secondaryGhost"
              onClick={onPublishCloseClick}
            >
              {t("Buttons.Cancel")}
            </HvButton>
            <HvButtonWrapper    
              accessId={AccessData.resultSwitchToggle.accessId}
              id="Submit"
              type="submit"
              variant="positive"
            >
              <Deploy color={"atmo1"} />
              {!publishApproveToggle
                ? t("ControlPanel.PublishPreliminary")
                : t("ControlPanel.publishApproved")}
            </HvButtonWrapper>
          </HvDialogActions>
          : ''
        }
      </form>
    </HvDialog>
  );
};

export default React.memo(PublishDialogView);
