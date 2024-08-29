import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";

import useNewDataDialog from "./useNewDataDialog";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";

const useStyles = makeStyles((theme) => ({
  dialog_style: {
    "& .HvDialog-paper": {
      maxWidth: 500,
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-normalText": {
      fontSize: 14,
      lineHeight: "21px",
    },
    "& .HvDialogActions-spacing": {
      "& :not(:first-child)": {
        marginLeft: 8,
      },
    },
  },
  title_Style: {
    padding: 16,
    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
    },
  },
  content_Style: {
    padding: "0px 62px 16px 52px",
  },
  action_Style: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },
  override_Btn: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    color: theme.hv.palette.accent.acce2,
  },
}));
const NewDataDialogView = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { handleClose, handleOverrideVersion, handleCreateVersion } =
    useNewDataDialog(props);

  return (
    <HvDialog
      className={classes.dialog_style}
      open={props.openNewDataView}
      onClose={()=>{props.setOpenNewDataView(false)}}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="New-data-dialog-cross-btn"
    >
      <HvDialogTitle
        id="New-data-dialog-title"
        className={classes.title_Style}
        customIcon={
            <img alt="dialog-info" src={ICONS.INFO}></img>
        }
      >
        {t("NewDataAvailable")}
      </HvDialogTitle>
      <HvDialogContent id="dialog-content" className={classes.content_Style}>
        {t("DeviationNextMsg")}
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton category="ghost" onClick={() => props.setOpenNewDataView(false)}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          id="Override-btn"
          className={classes.override_Btn}
          onClick={() => {
            handleOverrideVersion();
          }}
          variant="primarySubtle"
        >
          {t("OverrideVersion")}
        </HvButton>
        <HvButton
          id="Create-new-version-btn"
          onClick={() => {
            handleCreateVersion();
          }}
        >
          {t("CreateNewVersion")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};
NewDataDialogView.propTypes ={
  openNewDataView: PropTypes.bool,
  setOpenNewDataView: PropTypes.func
}

export default React.memo(NewDataDialogView);