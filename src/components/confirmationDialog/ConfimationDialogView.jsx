import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import useConfirmationDialog from "./useConfirmationDialog";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";
import { t } from "i18next";
import React from 'react';

const useStyles = makeStyles((theme) => ({
  titleStyle: {
    marginBottom: 20,
  },
}));

const ConfirmationDialogView = (props) => {
  const { t } = useTranslation();
  const { handleClose, handleClickOK } = useConfirmationDialog(props);
  const classes = useStyles();
  return (
    <HvDialog
      open={props.confirmationMsg}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="confirmation-dialog-cross-btn"
    >
      <HvDialogTitle id="alert-dialog-title" className={classes.titleStyle}>
        {t(props.titleId)}
      </HvDialogTitle>
      <HvDialogContent>
        {props.isArchive ? t("ArchiveConfirmationMsg") : t(props.messageId)}
      </HvDialogContent>
      <HvDialogActions>
        {props.defaultButton ? (
          <>
            <HvButton id="confirmation-dialog-ok-btn" onClick={handleClickOK} autoFocus>
              {t("OK")}
            </HvButton>
            {props?.showCancelButton ? (
              ""
            ) : (
              <HvButton id="confirmation-dialog-cancel" onClick={handleClose} category="ghost">
                {t("cancelPopup")}
              </HvButton>
            )}
          </>
        ) : (
          <>
            {" "}
            <HvButton id="ok-confirmation" onClick={handleClickOK} category="ghost">
              {t("OK")}
            </HvButton>
            <HvButton id="cancel-confirmation" onClick={handleClose} autoFocus>
              {t("cancelPopup")}
            </HvButton>
          </>
        )}
      </HvDialogActions>
    </HvDialog>
  );
};

ConfirmationDialogView.propTypes = {
  messageId: PropTypes.string.isRequired,
  titleId: PropTypes.string.isRequired,
  defaultButton: PropTypes.bool,
};

ConfirmationDialogView.defaultProps = {
  messageId: "OnCancelConfimationMessage",
  titleId: "Confirmation",
  defaultButton: false,
};

export default React.memo(ConfirmationDialogView);
