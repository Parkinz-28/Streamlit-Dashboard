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
import styles from "./styles";
import { confirmationVariant } from "@core/enums";
import { OK } from "@core/constants";

const ConfirmationView = () => {
  const { t } = useTranslation();
  const classes = styles;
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
        <HvButton id="ok-confirmation" onClick={handleClickOK} variant={"primary"}>
        {t("Buttons.OK")}
      </HvButton>
      <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus variant={"secondaryGhost"}>
        {t("Buttons.cancelPopup")}
      </HvButton>
      </>)
    }

    if (variant === confirmationVariant.Custom) {
      return (<>
        <HvButton id="ok-confirmation" onClick={handleClickOK} variant={"primary"}>
        {t("Buttons.OK")}
      </HvButton>
      <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus variant={"secondaryGhost"}>
        {t("Buttons.cancelPopup")}
      </HvButton>
      </>)
    }

    if (variant === confirmationVariant.Alert) {
      return (<>
        <HvButton
          id="confirmation-dialog-cancel"
          onClick={handleClose}
          variant="secondaryGhost"
        >
          {t("Buttons.cancelPopup")}
        </HvButton>
        <HvButton className={submitButtonText !== OK}  id="confirmation-dialog-ok-btn" onClick={handleClickOK} autoFocus variant={"negative"}>
          {t(submitButtonText)}
        </HvButton>
      </>)
    }

    if(variant === confirmationVariant.Reset) {
      return (<>
        <HvButton
          id="confirmation-dialog-cancel"
          onClick={handleClose}
          variant="secondaryGhost"
        >
          {t("Buttons.cancelPopup")}
        </HvButton>
        <HvButton id="confirmation-dialog-reset-btn" onClick={handleClickOK} autoFocus variant={"primary"}>
          {t(submitButtonText)}
        </HvButton>
      </>)
    }
    
    return (<>
      <HvButton id="ok-confirmation" onClick={handleClickOK} variant={"secondaryGhost"}>
        {t(submitButtonText)}
      </HvButton>
      <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus variant={"primary"}>
        {t("Buttons.cancelPopup")}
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
