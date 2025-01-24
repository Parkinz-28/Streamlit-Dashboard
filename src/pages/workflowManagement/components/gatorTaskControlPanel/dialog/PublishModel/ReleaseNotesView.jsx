import React from 'react';
import {
  HvDialog,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
  theme,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { useSelector } from 'react-redux';
import PropTypes from "prop-types";
import { css } from '@emotion/css';

const styles ={
  dialogPopUp: css({
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: 375,
      height: 168,
      borderRadius: 4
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
  contentStyling:css({
    display: "flex",
    flexDirection: "column",
    gap: 10,
    overflow: 'hidden'
  }),
  releaseNotes:css({
    margin: 5,
    overflow: "auto"
  })
};

const ReleaseNotesView = (props) => {
  const styling = styles;
  const { t } = useTranslation();
  let { openPublishDialog, closeDialog } = props;
  const { releaseNotes, releaseStatus } = useSelector(
    (state) => {
      const store = state.gatorStore;
      return {
        releaseStatus: store.releaseStatus,
        releaseNotes: store.releaseNotes
      }
    }
  );
  return (
      <HvDialog
        disableBackdropClick
        id="publishDialog"
        open={openPublishDialog}
        className={styling.dialogPopUp}
        onClose={closeDialog}
      >
        <HvDialogTitle maxHeight={50} className={styling.outputStatus}>
            <HvTypography id={"output-status"} classes={{root: styling.outputStatusTextColor}}>{t("Global.Result") + " " + releaseStatus}</HvTypography>
        </HvDialogTitle>
        <HvDialogContent className={styling.contentStyling}> 
            <HvTypography variant='label'>{t("Global.ReleaseNotes")}</HvTypography>
            <HvTypography className={styling.releaseNotes}>{releaseNotes}</HvTypography>
        </HvDialogContent>
      </HvDialog>
  );
};

ReleaseNotesView.propTypes = {
  openPublishDialog: PropTypes.bool,
  closeDialog: PropTypes.func,
};
export default React.memo(ReleaseNotesView);
