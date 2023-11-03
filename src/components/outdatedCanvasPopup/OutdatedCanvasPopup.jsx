import { HvButton, HvDialog, HvDialogActions, HvDialogContent, HvDialogTitle, HvTypography } from '@hitachivantara/uikit-react-core';
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from '@mui/styles';
import { ICONS } from 'assets/icons/icons';
import { disableAllButtonsInWorkSpace, setOutdatePopup, setOutdatedPopupStatus} from 'pages/workflowManagement/useWorkspaceManagementSlice';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

const useStyles = makeStyles((theme) => ({
  dialogBackground:{
    top:100
  },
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
  },
  lastUpdatedBy:{
    width:375, 
    height: 60, 
    display: 'flex', 
    padding: 10,
    background:`${theme.hv.palette.atmosphere.atmo2}`,
    marginTop: '0.5rem',
    flexDirection: "column" 
  },
  usedByName:{
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 2,
    letterSpacing: 0.36
  },
  timestampStyling:{
    textTransform: 'uppercase'
  }
}));

const OutdatedCanvasPopup = (props) => {
  const { t } = useTranslation();
  const { open, onDiscardClick } = props;
  const classes = useStyles();
  const dispatch = useDispatch();
  const workspaceChangesDoneBy = useSelector((store) => store.workSpaceSaveInfo.workspaceChangesDoneBy);
  const handleOnClose = () => {
    dispatch(setOutdatedPopupStatus(false));
    dispatch(disableAllButtonsInWorkSpace());
  }
  return (
    <div>
      <HvDialog open = {open} classes={{paper: classes.dialogPaper, closeButton: classes.closeButton, background:classes.dialogBackground}} onClose={handleOnClose}>
        <HvDialogTitle className={classes.titleStyle} customIcon={<img src={ICONS.INFO}></img>}>{t("Outdated_Canvas")}</HvDialogTitle>
        <HvDialogContent indentContent={true}> 
        {t("OutDatePopupMessage")}
        <a className={classes.lastUpdatedBy}> 
          {/* //<div className={classes.lastUpdatedBy}> */}
            <HvTypography classes={{root: classes.usedByName}}>{workspaceChangesDoneBy?.given_name + " " + workspaceChangesDoneBy?.family_name}</HvTypography>
            <HvTimeAgo timestamp = {workspaceChangesDoneBy?.lastupdated_at} justText = {true} classes={{root: classes.timestampStyling}} component={<HvTypography/>}></HvTimeAgo>
          {/* </div> */}
        </a>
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
