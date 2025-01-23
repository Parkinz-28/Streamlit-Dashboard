import React from 'react';
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  theme
} from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";

import useDuplicateProjectDialog from "./useDuplicateProjectDialog";
import { css } from '@emotion/css';

const styles = {
  papperStyle: css({
    "& .HvDialog-paper": {
      maxWidth: 429,
      maxHeight: 207,
      borderRadius: 4
    },
  }),
  dialogStyles: css({
    display: "flex",
  }),
  clearDataStyles: css({
    backgroundColor: theme.colors.atmo2,
    color: theme.colors.secondary,
  }),
  dialogContentStyles: css({
    paddingLeft: 55,
    paddingRight: 55,
  }),
};

const DuplicateProjectDialogView = (props) => {
  const { t } = useTranslation();
  const { handleClose, handleDuplicateProjectClick, isDisabled } =
    useDuplicateProjectDialog(props);
  const classes = styles;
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
          {t("Projects.DuplicateConfirmationHeader")}
        </div>
      </HvDialogTitle>
      <HvDialogContent className={classes.dialogContentStyles}>
        {t("Projects.DuplicateConfirmationMsg")}
      </HvDialogContent>
      <HvDialogActions>
        <HvButton id="cancel-dialog" onClick={handleClose} variant="secondaryGhost">
          {t("Buttons.Cancel")}
        </HvButton>
        <HvButton
          disabled= {isDisabled}
          onClick={() => {
            handleDuplicateProjectClick(false);
          }}
          variant="secondaryGhost"
          className={classes.clearDataStyles}
          id="clearData-button"
        >
          {t("Projects.ClearData")}
        </HvButton>
        <HvButton
          disabled= {isDisabled}
          onClick={() => {
            handleDuplicateProjectClick(true);
          }}
          autoFocus
          id="keepData-button"
        >
          {t("Projects.KeepData")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

DuplicateProjectDialogView.propTypes = {};

export default React.memo(DuplicateProjectDialogView);
