import { HvButton, HvDialog, HvDialogActions, HvDialogContent, HvDialogTitle, HvTypography } from '@hitachivantara/uikit-react-core';
import { HvTimeAgo } from '@hitachivantara/uikit-react-lab';
import { makeStyles } from '@mui/styles';
import { ICONS } from '@assets/icons/icons';
import { setControlPanelDirty } from '@pages/workflowManagement/components/store/workspaceSlice';
import { setAggregatorPanelDirty } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { disableAllButtonsInWorkSpace, setOutdatedPopupStatus } from '@pages/workflowManagement/workspaceManagementSlice';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

const useStyles = makeStyles((theme) => ({
  dialogPaper: {
    width: 500,
    borderRadius: 4
  },
  titleStyle: {
    padding: 16,
    height: 64,
    display: "flex",
    gap: 8
  },
  discardAndRefreshButton: {
    backgroundColor: `${theme.hv.palette.accent.acce3}`,
    "&:hover": {
      backgroundColor: `${theme.hv.palette.accent.acce3}`
    }
  },
  closeButton: {
    top: 16
  },
  actionStyling: {
    padding: 16,
    height: 64
  },
  lastUpdatedBy: {
    width: 375,
    height: 60,
    display: 'flex',
    padding: 10,
    background: `${theme.hv.palette.atmosphere.atmo2}`,
    marginTop: '0.5rem',
    flexDirection: "column",
    textDecoration: "none",
    color: `${theme.hv.palette.accent.acce1}`,
    borderRadius: 2
  },
  usedByName: {
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 2,
    letterSpacing: 0.36
  },
  timestampStyling: {
    textTransform: 'uppercase',
    color: `${theme.hv.palette.atmosphere.atmo5}`,
    fontWeight: 700,
    fontSize: 10
  }
}));

const OutdatedCanvasPopup = (props) => {
  const { t } = useTranslation();
  const { open, onDiscardClick } = props;
  const classes = useStyles();
  const dispatch = useDispatch();
  const workspaceChangesDoneBy = useSelector((store) => store.workSpaceSaveInfo.workspaceChangesDoneBy);
  const isDirty = useSelector((state) => state.workspaceStore.canvas?.selectedNode?.Input.IsInputDirty);
  const isAggregatorPanelDirty = useSelector((state) => state.gatorStore.IsAggreInputDirty);

  const handleOnClose = () => {
    if(isDirty || isAggregatorPanelDirty){
      dispatch(setControlPanelDirty(false));
      dispatch(setAggregatorPanelDirty(false));
    }
    dispatch(setOutdatedPopupStatus(false));
    dispatch(disableAllButtonsInWorkSpace());
  }
  return (
    <div>
      <HvDialog id = "outdated-canvas-popup" open={open} classes={{ paper: classes.dialogPaper, closeButton: classes.closeButton }} onClose={handleOnClose}>
        <HvDialogTitle className={classes.titleStyle} customIcon={<img alt='info-icon' src={ICONS.INFO}></img>}>{t("Outdated_Canvas")}</HvDialogTitle>
        <HvDialogContent indentContent={true}>
          {t("OutDatePopupMessage")}
          <a className={classes.lastUpdatedBy} href={`mailto:${workspaceChangesDoneBy?.email_id}`}>
            <HvTypography classes={{ root: classes.usedByName }}>{workspaceChangesDoneBy?.given_name + " " + workspaceChangesDoneBy?.family_name}</HvTypography>
            <HvTypography classes={{root: classes.timestampStyling}}>
              {t("LAST_SAVED")}
              <HvTimeAgo timestamp={workspaceChangesDoneBy?.lastupdated_at} justText={true} classes={{ root: classes.timestampStyling }}/>
            </HvTypography>
          </a>
        </HvDialogContent>
        <HvDialogActions classes={{ root: classes.actionStyling }}>
          <HvButton category='ghost' onClick={handleOnClose}>{t("Cancel")}</HvButton>
          <HvButton
            classes={{ primary: classes.discardAndRefreshButton }}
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
