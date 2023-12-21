import React from "react";
import useHarmonicsOutputDataModel from "./useHarmonicsOutputDataModel";
import { useTranslation } from "react-i18next";
import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import { taskExecutionStatus } from "@core/enums";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import DownloadAssetDialog from "../../../workflowManagement/components/computingTaskControlPanel/ComputingTaskActionPanel/dialogs/DownloadAsset/DownloadAssetDialog";

const useStyles = makeStyles((theme) => ({
    contentStyle: {
      marginTop: 30,
      marginLeft: 300,
      fontWeight: "200" 
     },
     buttonStyle: {
        marginTop: 90,
        marginLeft: 320,
        border: `1px solid ${theme.hv.palette.accent.acce6}`,
        borderRadius: "2px"
    },
    iconStyle: {
        marginTop: 70,
        marginLeft: 360   
    },
    buttonTextStyles: {
        color: theme.hv.palette.accent.acce8,
    },
    panelstyle: {
        marginTop: 200,
        marginLeft: 350
    },
    panelButtonstyle: {
        marginTop: 30,
        marginLeft: 310,
        border: `1px solid ${theme.hv.palette.accent.acce6}`,
        borderRadius: "2px"
    }
  }));

function HarmonicsOutputDataModel(props) {
  const classes = useStyles();
  const {
    closeAsset,
    onDownloadClick,
    isAssetDialogOpened
  } = useHarmonicsOutputDataModel(props);
  const { t } = useTranslation();

  const isCalculated = props.executionStatus === taskExecutionStatus.New || props.executionStatus === taskExecutionStatus.NotSaved || 
  props.executionStatus === taskExecutionStatus.Uninitialized || props.executionStatus === taskExecutionStatus.Draft || 
  props.executionStatus === taskExecutionStatus.CopiedNotSaved || props.executionStatus === taskExecutionStatus.Initiated || 
  props.executionStatus === taskExecutionStatus.Queued || props.executionStatus === taskExecutionStatus.FailedToInitiate || 
  props.executionStatus === taskExecutionStatus.Calculating || props.executionStatus === taskExecutionStatus.Cancelled


  return (
    <>
    {isCalculated ? ( 
      <div>
         <img alt="doc-img" className={`${props.panelToggle ? classes.panelstyle : classes.iconStyle}`} src={ICONS.DOC} />
         <HvTypography variant="disabledText" className={classes.contentStyle}>{t("CalculateToGenerateAssets")}</HvTypography>
      </div>) : 
      <div>
        <img alt="doc-img" variant="primary" className={`${props.panelToggle ? classes.panelstyle : classes.iconStyle}`} src={ICONS.DOCBLUE} />
      <HvButton 
      variant="secondary"
      className={classes.panelButtonstyle}
      onClick={() => onDownloadClick()}
      id= "download-btn"
      >
      <HvTypography
        variant="body"
        className={classes.buttonTextStyles}        
        id="autoscroll" 
      >
        {t("DownloadAssets")}
      </HvTypography>
      </HvButton>
      </div> }
    {isAssetDialogOpened && (
        <DownloadAssetDialog
          openDialog={isAssetDialogOpened}
          closeDialog={closeAsset}
          workspaceId={props.workspaceId}
          taskInstanceId={props.taskInstanceId}
          taskName={props.taskName}
        />
      )}
    </>
  );
}

export default React.memo(HarmonicsOutputDataModel);
