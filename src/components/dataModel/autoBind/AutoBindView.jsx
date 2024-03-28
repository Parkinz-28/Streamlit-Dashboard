import React from 'react';
import { Add } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvButton,
  HvDialogContent,
} from "@hitachivantara/uikit-react-core";
import AutoBindSources from "./components/AutoBindSources";
import useAutoBind from './useAutoBind';
import useStyles from "./styles";
import AutoBindParameterMappings from './components/AutoBindParameterMappings';
import AutoBindTarget from './components/AutoBindTarget';

const AutoBindView = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const {
    onCloseClickHandler,
    onSubmitClickHandler,
    onAddSource,
    workSpaceId,
    TargetInstance,
    open,
    canAddSource
  } = useAutoBind(props);

  return (
    <HvDialog
      className={classes.dialog_style}
      open={open}
      onClose={() => { onCloseClickHandler() }}
      disableBackdropClick
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="add-edit-column-dialog-cross-btn"
    >
      <HvDialogTitle
        id="data-binding-title"
        customIcon={<img alt="" src={ICONS.AUTOBIND} />}
        className={classes.titleStyle}
      >
        {`${t("AutoBind")}`}
      </HvDialogTitle>
      <HvDialogContent className={classes.themeContainer}>
        <div className={classes.flexDisplay}>
          <div className={classes.sourcesContainer}>
          <AutoBindSources workSpaceId={workSpaceId}
            TargetInstance={TargetInstance}></AutoBindSources>
            </div>
            <div className={classes.targetContainer}>
            <AutoBindTarget></AutoBindTarget>
            </div>
        </div>
        <HvButton
          id={"AddSource"}
          category="ghost"
          startIcon={<Add />}
          onClick={() => {
            onAddSource()
          }}
          disabled={!canAddSource}
        >
          {t("AddSource")}
        </HvButton>
        <AutoBindParameterMappings
          workSpaceId={workSpaceId}
          TargetInstance={TargetInstance}>
        </AutoBindParameterMappings>
      </HvDialogContent>
      <HvDialogActions className={classes.action_Style}>
        <HvButton category="ghost" onClick={() => { onCloseClickHandler() }}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          id="Create-new-version-btn"
          onClick={() => {
            onSubmitClickHandler()
          }}
        >
          {t("CreateBindings")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default AutoBindView;