import React from "react";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

import useConfirmationDialog from "./useConfirmationDialog";
import { ON_CANCEL_CONFIMATION_MESSAGE, CONFIRMATION } from "@core/constants";
import { ICONS } from "@assets/icons/icons";
import useStyles from "./styles";

const ConfirmationDialogView = (props) => {
  const { t } = useTranslation();
  const { handleClose, handleClickOK, handleClickContinue } =
    useConfirmationDialog(props);
  const classes = useStyles();

  return (
    <HvDialog
      className={classes.dialogStyle}
      open={props.confirmationMsg}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="confirmation-dialog-cross-btn"
      disableBackdropClick
    >
      <HvDialogTitle
        id="alert-dialog-title"
        className={classes.titleStyle}
        customIcon={<img alt="dialog-info" src={ICONS.INFO}></img>}
      >
        {props.titleId && t(props.titleId)}
      </HvDialogTitle>
      <HvDialogContent className={classes.contentStyle}>
        {props.messageId && t(props.messageId)}
      </HvDialogContent>
      <HvDialogActions className={classes.actionStyle}>
        {props.defaultButton ? (
          <>
            <HvButton
              id="confirmation-dialog-cancel"
              onClick={handleClose}
              category="ghost"
            >
              {t("cancelPopup")}
            </HvButton>
            <HvButton
              className={classes.deleteButton}
              id="confirmation-dialog-ok-btn"
              onClick={props?.delete ? handleClickContinue : handleClickOK}
              autoFocus
            >
              {props.isArchive
                ? t("Archive")
                : props?.delete
                  ? t("Unlink_dependencies")
                  : props.showLeaveButton
                    ? t("Leave")
                    : t("OK")}
            </HvButton>
          </>
        ) : (
          <>
            <HvButton
              id="ok-confirmation"
              onClick={handleClickOK}
              category={props?.reverseVarint ? "" : "ghost"}
            >
              {t("OK")}
            </HvButton>
            <HvButton
              id="cancel-confirmation"
              onClick={handleClose}
              autoFocus
              category={props?.reverseVarint ? "ghost" : ""}
            >
              {t("cancelPopup")}
            </HvButton>
          </>
        )}
      </HvDialogActions>
    </HvDialog>
  );
};

ConfirmationDialogView.propTypes = {
  messageId: PropTypes.string,
  titleId: PropTypes.string,
  defaultButton: PropTypes.bool,
  confirmationMsg: PropTypes.bool,
  isArchive: PropTypes.bool,
  showCancelButton: PropTypes.bool,
  showLeaveButton: PropTypes.bool,
};

ConfirmationDialogView.defaultProps = {
  messageId: ON_CANCEL_CONFIMATION_MESSAGE,
  titleId: CONFIRMATION,
  defaultButton: false,
  showLeaveButton: false,
};

export default React.memo(ConfirmationDialogView);
