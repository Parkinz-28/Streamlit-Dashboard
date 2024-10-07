import React from 'react';
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";

import useDuplicateProjectDialog from "./useDuplicateProjectDialog";

const useStyles = makeStyles((theme) => ({
  papperStyle: {
    backgroundColor: theme.hv.palette.atmosphere.atmo6,
    "& .HvDialog-paper": {
      maxWidth: 429,
      maxHeight: 207,
    },
  },
  dialogStyles: {
    display: "flex",
  },
  clearDataStyles: {
    backgroundColor: theme.hv.palette.atmosphere.atmo7,
    color: theme.hv.palette.accent.acce1,
  },
  dialogContentStyles: {
    paddingLeft: 55,
    paddingRight: 55,
  },
}));

const DuplicateProjectDialogView = (props) => {
  const { t } = useTranslation();
  const { handleClose, handleDuplicateProjectClick, isDisabled } =
    useDuplicateProjectDialog(props);
  const classes = useStyles();
  return (
    <HvDialog
      open={props.confirmationMsg}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      className={classes.papperStyle}
      id="duplicateProject-dialog"
    >
      <HvDialogTitle id="alert-dialog-title">
        <div id="dialog-info" className={classes.dialogStyles}>
          <Save />
          {t("DuplicateConfirmationHeader")}
        </div>
      </HvDialogTitle>
      <HvDialogContent className={classes.dialogContentStyles}>
        {t("DuplicateConfirmationMsg")}
      </HvDialogContent>
      <HvDialogActions>
        <HvButton id="cancel-dialog" onClick={handleClose} category="ghost">
          {t("Cancel")}
        </HvButton>
        <HvButton
          disabled= {isDisabled}
          onClick={() => {
            handleDuplicateProjectClick(false);
          }}
          category="ghost"
          className={classes.clearDataStyles}
          id="clearData-button"
        >
          {t("ClearData")}
        </HvButton>
        <HvButton
          disabled= {isDisabled}
          onClick={() => {
            handleDuplicateProjectClick(true);
          }}
          autoFocus
          id="keepData-button"
        >
          {t("KeepData")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

DuplicateProjectDialogView.propTypes = {};

DuplicateProjectDialogView.defaultProps = {};

export default React.memo(DuplicateProjectDialogView);
