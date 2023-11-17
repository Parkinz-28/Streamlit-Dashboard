import React from 'react';
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";

import useConfirmationDialog from "./useConfirmationDialog";
import { ON_CANCEL_CONFIMATION_MESSAGE, CONFIRMATION } from 'core/constants';

const useStyles = makeStyles((theme) => ({
  titleStyle: {
    marginBottom: 20,
  },
}));

const ConfirmationDialogView = (props) => {
  const { t } = useTranslation();
  const { handleClose, handleClickOK,handleClickContinue } = useConfirmationDialog(props);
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
          {props.messageId==="deleteDependentNodeMessage"?
          <HvButton id="confirmation-dialog-ok-btn" onClick={handleClickContinue} autoFocus>
             {t("Unlink_dependencies")}
             </HvButton>:
          <HvButton id="confirmation-dialog-ok-btn" onClick={handleClickOK} autoFocus>
            {t("OK")}
          </HvButton>}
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
  messageId: PropTypes.string,
  titleId: PropTypes.string,
  defaultButton: PropTypes.bool,
};

ConfirmationDialogView.defaultProps = {
  messageId: ON_CANCEL_CONFIMATION_MESSAGE,
  titleId: CONFIRMATION,
  defaultButton: false,
};

export default React.memo(ConfirmationDialogView);
