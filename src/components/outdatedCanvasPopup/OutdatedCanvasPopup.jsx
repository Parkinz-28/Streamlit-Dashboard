import { HvButton, HvDialog, HvDialogActions, HvDialogContent, HvDialogTitle } from '@hitachivantara/uikit-react-core';
import { makeStyles } from '@mui/styles';
import { ICONS } from 'assets/icons/icons';
import { disableAllButtonsInWorkSpace, setOutdatePopup, setOutdatedPopupStatus} from 'pages/workflowManagement/useWorkspaceManagementSlice';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';

const useStyles = makeStyles((theme) => ({
  dialogPaper:{
    width:500
  },
  titleStyle: {
    padding: 16,
    height: 64,
    display: "flex",
    gap: 8
  },
  discardAndRefreshButton:{
    backgroundColor: `${theme.hv.palette.accent.acce3}`,
    "&:hover":{
      backgroundColor: `${theme.hv.palette.accent.acce3}`
    }
  },
  closeButton:{
    top:16
  },
  actionStyling:{
    padding:16,
    height:64
  }
}));

const OutdatedCanvasPopup = (props) => {
  const { t } = useTranslation();
  const { open, onDiscardClick } = props;
  const classes = useStyles();
  const dispatch = useDispatch();
  const handleOnClose = () => {
    dispatch(setOutdatedPopupStatus(false));
    dispatch(disableAllButtonsInWorkSpace());
  }
  return (
    <div>
      <HvDialog open = {open} classes={{paper: classes.dialogPaper, closeButton: classes.closeButton}} onClose={handleOnClose}>
        <HvDialogTitle className={classes.titleStyle} customIcon={<img src={ICONS.INFO}></img>}>{t("Outdated_Canvas")}</HvDialogTitle>
        <HvDialogContent indentContent={true}> 
        {t("OutDatePopupMessage")}
        </HvDialogContent>
        <HvDialogActions classes={{root: classes.actionStyling}}>
          <HvButton category='ghost' onClick={handleOnClose}>{t("Cancel")}</HvButton>
          <HvButton 
          classes={{ primary: classes.discardAndRefreshButton } }
          onClick={onDiscardClick}
          >
            {t("DiscardChangesAndRefresh")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </div>
  )
}

export default React.memo(OutdatedCanvasPopup);
