import React from 'react';
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogActions,
  HvDialogContent,
  HvTypography,
  HvLoading, 
  HvButton
} from "@hitachivantara/uikit-react-core";
import AutoBindSources from "./components/AutoBindSources";
import useAutoBind from './useAutoBind';
import styles from "./styles";
import AutoBindParameterMappings from './components/AutoBindParameterMappings';
import AutoBindTarget from './components/AutoBindTarget';
import { INTEGRATOR } from '@core/constants';
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';

const AutoBindView = (props) => {
  const classes = styles;
  const { t } = useTranslation();
  const {
    onCloseClickHandler,
    onSubmitClickHandler,
    onAddSource,
    isDataLoading,
    workSpaceId,
    TargetInstance,
    openAutobind,
    canAddSource,
    isSourcesLoading,
    appliedMappings,
    selectedSourceNodes,
    buttonLoader,
    setButtonLoader,
    targetColumnSuggestions,
    inputMetaDataDetails,
    isCircularConnection
  } = useAutoBind(props);
  const selectedSources = selectedSourceNodes.filter((node)=> node.sourceInstance !== null && node?.sourceInstance.type !== INTEGRATOR[0])
  return (
    <HvDialog
      className={classes.dialog_style}
      open={openAutobind}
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
        <HvTypography variant="label">
          {t("AutoBind")}
        </HvTypography> 
      </HvDialogTitle>
      <HvDialogContent className={classes.themeContainer} indentContent>
        <div className={classes.flexDisplay}>
          <div className={classes.sourcesContainer}>
            <AutoBindSources workSpaceId={workSpaceId}
              TargetInstance={TargetInstance}
              canAddSource={canAddSource}
              inputMetaDataDetails={inputMetaDataDetails}
              onAddSource={onAddSource}
              isSourcesLoading={isSourcesLoading}>
            </AutoBindSources>
          </div>
          <div className={classes.targetContainer}>
            <AutoBindTarget></AutoBindTarget>
          </div>
        </div>
        <AutoBindParameterMappings
          workSpaceId={workSpaceId}
          TargetInstance={TargetInstance}>
        </AutoBindParameterMappings>
      </HvDialogContent>
        {!isDataLoading && selectedSources?.length > 0 && appliedMappings?.length === 0 && !targetColumnSuggestions?.length &&
          <div className={classes.NoBindingsErrorContainer}>
            <img alt="" src={ICONS.INFORMATION}></img>
            <HvTypography id={"no-value-text"}>
              {t("NoBindings")}. {t("TryAdjustSourcesAndTargetMessage")}
            </HvTypography>
          </div>
        }
      <HvDialogActions className={classes.action_Style}>
        <HvButton
          variant="secondaryGhost" onClick={() => { onCloseClickHandler() }}>
          {t("Cancel")}
        </HvButton>
        <HvButtonWrapper {...AccessData.autoBindAccess} accessType={AccessType.enablement} 
          id="create-bindings-btn"
          startIcon={
            buttonLoader && (
              <HvLoading
                small
                color="white"
                className={classes.loaderDisplay}
              ></HvLoading>
            )
          }
          onClick={() => {
            if (!isDataLoading) {
              setButtonLoader(true);
              onSubmitClickHandler();
            }
          }}
          andAccess={isCircularConnection}
        >
          {t("CreateBindings")}
        </HvButtonWrapper>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(AutoBindView);