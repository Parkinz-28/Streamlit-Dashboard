import React from "react";
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  theme,
} from "@hitachivantara/uikit-react-core";

import useNewDataDialog from "./useNewDataDialog";
import { ICONS } from "@assets/icons/icons";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const styles = {
  dialog_style: css({
    "& .HvDialog-paper": {
      maxWidth: 500,
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-body": {
      fontSize: 14,
      lineHeight: "21px",
    },
    "& .HvDialogActions-spacing": {
      "& :not(:first-child)": {
        marginLeft: 8,
      },
    },
  }),
  title_Style: css({
    padding: 16,
    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
    },
  }),
  content_Style: css({
    padding: "0px 62px 16px 52px",
  }),
  action_Style: css({
    borderTop: `1px solid ${theme.colors.atmo2}`,
    padding: 16,
  }),
  override_Btn: css({
    border: `1px solid ${theme.colors.primary}`,
    color: theme.colors.primary,
  }),
};
const NewDataDialogView = (props) => {
  const classes = styles;
  const { t } = useTranslation();
  const { handleOverrideVersion, handleCreateVersion } =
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
        {t("Global.NewDataAvailable")}
      </HvDialogTitle>
      <HvDialogContent id="dialog-content" className={classes.content_Style}>
        {t("ControlPanel.DeviationNextMsg")}
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton variant="secondaryGhost" onClick={() => props.setOpenNewDataView(false)}>
          {t("Buttons.Cancel")}
        </HvButton>
        <HvButton
          id="Override-btn"
          className={classes.override_Btn}
          onClick={() => {
            handleOverrideVersion();
          }}
          variant="primarySubtle"
        >
          {t("ControlPanel.OverrideVersion")}
        </HvButton>
        <HvButton
          id="Create-new-version-btn"
          onClick={() => {
            handleCreateVersion();
          }}
        >
          {t("Buttons.CreateNewVersion")}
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