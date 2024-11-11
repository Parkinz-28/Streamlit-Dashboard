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
    marginTop: "10px",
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
  publishPreliminary: css({
    backgroundColor: theme.colors.positive,
    "&:hover": {
      backgroundColor: theme.colors.positive,
    },
    "&:active": {
      backgroundColor: theme.colors.positive,
    },
    "&:focus": {
      backgroundColor: theme.colors.positive,
    },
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
            {!isPublished ? t("Publish") : t("Published")}
          </div>
        </HvDialogTitle>

        <Divider className={styling.divider}></Divider>
        <HvDialogContent>
          {!isPublished || (isEyeCanvasPublished === true) ?
            <div className={styling.toggleStyle}>
              <HvSwitchWrapper 
                {...AccessData.resultSwitchToggel}
                id={"result-switchToggel"}
                className={styling.outputToggle}
                onChange={handleSwitch}
              />
              <HvTypography id={"result-approved"}>{t("ResultApprove")}</HvTypography>
            </div> :
            <div className={styling.outputStatus}>
              <HvTypography id={"output-status"} classes={{ root: styling.outputStatusTextColor }}>{t("Result") + " " + outputStatus}</HvTypography>
            </div>
          }
          <Controller
            name={"releaseNotes"}
            control={control}
            render={({ field: { name } }) => (
              <HvTextAreaWrapper 
                accessId= {AccessData.publishNotes.accessId} 
                accessType = {AccessType.readOnly} 
                andAccess= {isPublished && isEyeCanvasPublished !== true}
                hideCounter
                blockMax
                className={styling.textArea}
                defaultValue={isEyeCanvasPublished === true ? '' : releasedNotes?.trim()}
                onBlur={(e) => getReleaseNotes(e)}
                label={t("ReleaseNotes")}
                status={parseStatus(name)}
                statusMessage={parseStatusMessage(name)}
                placeholder={t("DescriptionAreaPlaceHolder")}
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
              {t("Cancel")}
            </HvButton>
            <HvButtonWrapper {...AccessData.resultSwitchToggel}
              id="Submit"
              type="submit"
              className={styling.publishPreliminary}
              variant="primary"
            >
              <Deploy color={"atmo1"} />
              {!publishApproveToggle
                ? t("PublishPreliminary")
                : t("publishApproved")}
            </HvButtonWrapper>
          </HvDialogActions>
          : ''
        }
      </form>
    </HvDialog>
  );
};

export default React.memo(PublishDialogView);
