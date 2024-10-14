import React from "react";
import { useSelector } from "react-redux";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvLoading,
} from "@hitachivantara/uikit-react-core";

import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import SLDAsymWithLabels from "./SLDAsymWithLabels";
import SLDSymWithLabels from "./SLDSymWithLabels";
import { MCPCREEPAGE_ASYMMETRICAL_TASKIDS, MCPCREEPAGE_SYMMETRICAL_TASKIDS} from "@core/constants";


const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "60%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  },
  titleStyle: {
    height: 75,
    borderBottom: `2px solid${theme.hv.palette.atmosphere.atmo4}`,
    marginBottom: 20,
  },
  contentStyle: {
    height: 401,
  },
  actionStyle: {
    height: 75,
    "& .HvDialogActions-root": {
      borderTop: "none",
    },
  },
  imgStyle: {
    cursor: "pointer",
  },
  content: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    height: "60vh",
  },
  imgBoxStyle: {
    display: "flex",
    justifyContent: "center",
  },
}));
const CreepageVoltageView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const appStyles = defaultAppStyles();

  const taskId = useSelector((state) => state.workspaceStore.canvas.selectedNode?.nodeDetails?.data?.taskId);
  
  return (
    <>
      <HvDialog
        open={true}
        onClose={() => {
          props.handleCloseCreepageVoltageSLD();
        }}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        disableBackdropClick
        className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
      >
        <HvDialogTitle id="data-binding-title" className={classes.titleStyle}>
          {`${t("creepageVoltageSLD")}`}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle}>
          <div className={classes.imgBoxStyle}>
            {MCPCREEPAGE_ASYMMETRICAL_TASKIDS.includes(taskId) ? 
              (<SLDAsymWithLabels />) :  MCPCREEPAGE_SYMMETRICAL_TASKIDS.includes(taskId) ? (<SLDSymWithLabels />)
             : (
              <HvLoading className={classes.content} />
            )}
          </div>
        </HvDialogContent>
        <HvDialogActions className={classes.actionStyle}>
          <HvButton
            id="apply"
            onClick={() => {
              props.handleCloseCreepageVoltageSLD();
            }}
            category="primary"
            type="submit"
          >
            {t("Close")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default React.memo(CreepageVoltageView);
