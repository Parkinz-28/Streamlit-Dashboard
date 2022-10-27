import * as React from 'react';
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvTe,
  HvDialogActions,
  HvButton
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next';
import useConfirmationDialog from './useConfirmationDialog';
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles((theme) => ({
  titleStyle: {
    marginBottom: 20
  }
}));

export default function ConfirmationDialogView(props) {
  const { t } = useTranslation();
  const { handleClose, handleClickOK } = useConfirmationDialog(props);
  const classes = useStyles();
  return (
    <HvDialog
      open={props.confirmationMsg}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <HvDialogTitle id="alert-dialog-title" className={classes.titleStyle}>
        {""}
      </HvDialogTitle>
      <HvDialogContent>
        {t('OnCancelConfimationMessage')}
      </HvDialogContent>
      <HvDialogActions>
        <HvButton onClick={handleClickOK} category="ghost">OK</HvButton>
        <HvButton onClick={handleClose} autoFocus>CANCEL</HvButton>
      </HvDialogActions>
    </HvDialog >
  );
}
