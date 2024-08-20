import React from "react";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";

import { ICONS } from "@assets/icons/icons";
import useConfirmation from "./useConfirmation";
import useStyles from "./styles";
import { confirmationVariant } from "@core/enums";
import { OK } from "@core/constants";

const ConfirmationView = () => {
  const { t } = useTranslation();
  const classes = useStyles();
  const {
    openConfirmation,
    titleId,
    message,
    variant,
    handleClose, handleClickOK, submitButtonText } =
    useConfirmation();
  const actionButtonsVariant = (variant) => {
    if (variant === confirmationVariant.OKDefault) {
      return (<>
        <HvButton id="ok-confirmation" onClick={handleClickOK} category={""}>
        {t("OK")}
      </HvButton>
      <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus category={"ghost"}>
        {t("cancelPopup")}
      </HvButton>
      </>)
    }

    if (variant === confirmationVariant.Custom) {
      return (<>
        <HvButton id="ok-confirmation" onClick={handleClickOK} category={""}>
        {t("OK")}
      </HvButton>
      <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus category={"ghost"}>
        {t("cancelPopup")}
      </HvButton>
      </>)
    }

    if (variant === confirmationVariant.Alert) {
      return (<>
        <HvButton
          id="confirmation-dialog-cancel"
          onClick={handleClose}
          category="ghost"
        >
          {t("cancelPopup")}
        </HvButton>
        <HvButton className={submitButtonText !== OK && classes.deleteButton}  id="confirmation-dialog-ok-btn" onClick={handleClickOK} autoFocus category={"ghost"}>
          {t(submitButtonText)}
        </HvButton>
      </>)
    }
    
    return (<>
      <HvButton id="ok-confirmation" onClick={handleClickOK} category={"ghost"}>
        {t(submitButtonText)}
      </HvButton>
      <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus category={""}>
        {t("cancelPopup")}
      </HvButton>
    </>)
  }

  return (
    <HvDialog
      className={classes.dialogStyle}
      open={openConfirmation}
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
        {t(titleId)}
      </HvDialogTitle>
      <HvDialogContent className={classes.contentStyle}>
        {t(message)}
      </HvDialogContent>
      <HvDialogActions className={classes.actionStyle}>
        {actionButtonsVariant(variant)}
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(ConfirmationView);
