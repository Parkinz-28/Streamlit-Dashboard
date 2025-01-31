import React from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  HvLoading,
  theme,
} from "@hitachivantara/uikit-react-core";

import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import SLDAsymWithLabels from "./SLDAsymWithLabels";
import SLDSymWithLabels from "./SLDSymWithLabels";
import { css } from "@emotion/css";

const styles = {
  dialogStyle: css({
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "60%",
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
    },
  }),
  titleStyle: css({
    height: 75,
    borderBottom: `2px solid${theme.colors.atmo4}`,
    marginBottom: 20,
  }),
  contentStyle: css({
    height: 401,
  }),
  actionStyle: css({
    height: 75,
    "& .HvDialogActions-root": {
      borderTop: "none",
    },
  }),
  imgStyle: css({
    cursor: "pointer",
  }),
  content: css({
    backgroundColor: theme.colors.atmo1,
    height: "60vh",
  }),
  imgBoxStyle: css({
    display: "flex",
    justifyContent: "center",
  }),
};

const COMPONENT_MAPPING = {
  SLDSymWithLabels: SLDSymWithLabels,
  SLDAsymWithLabels: SLDAsymWithLabels,
};

const CreepageVoltageView = (props) => {
  const { t } = useTranslation();
  const classes = styles;
  const appStyles = defaultAppStyles;

  // Get the component name 
  const componentName = useSelector((state) =>state.workspaceStore.canvas.selectedNode.additional_configuration?.imagePopup?.componentName);
  const RenderedComponent = COMPONENT_MAPPING[componentName];
  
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
          {`${t("ControlPanel.creepageVoltageSLD")}`}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle}>
          <div className={classes.imgBoxStyle}>
            {RenderedComponent ? (<RenderedComponent />) 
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
            variant="primary"
            type="submit"
          >
            {t("Global.Close")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
    </>
  );
};

export default React.memo(CreepageVoltageView);
