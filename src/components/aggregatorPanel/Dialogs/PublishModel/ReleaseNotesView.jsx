import React from 'react';
import {
  HvDialog,
  HvDialogTitle,
  HvTypography,
  HvDialogContent,
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { useSelector } from 'react-redux';
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
  dialogPopUp: {
    overflow: "hidden",
    "& .HvDialog-paper": {
      width: 375,
      height: 168,
      borderRadius: 4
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
    fontSize: 13,
    textTransform: "uppercase"
  },
  contentStyling:{
    display: "flex",
    flexDirection: "column",
    gap: 10,
    overflow: 'hidden'
  },
  releaseNotes:{
    margin: 5,
    overflow: "auto"
  }
}));

const ReleaseNotesView = (props) => {
  const styling = useStyles();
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
    <>
      <HvDialog
        disableBackdropClick
        id="publishDialog"
        open={openPublishDialog}
        className={styling.dialogPopUp}
        onClose={closeDialog}
      >
        <HvDialogTitle className={styling.outputStatus}>
            <HvTypography id={"output-status"} classes={{root: styling.outputStatusTextColor}}>{t("Result") + " " + releaseStatus}</HvTypography>
        </HvDialogTitle>
        <HvDialogContent className={styling.contentStyling}> 
            <HvTypography variant='highlightText'>{t("ReleaseNotes")}</HvTypography>
            <HvTypography className={styling.releaseNotes}>{releaseNotes}</HvTypography>
        </HvDialogContent>
      </HvDialog>
    </>
  );
};
GatorDataModel.propTypes = {
  isReadyOnly: PropTypes.bool,
  isDisabled: PropTypes.bool,
  tabelStatus: PropTypes.string
};
export default React.memo(ReleaseNotesView);
