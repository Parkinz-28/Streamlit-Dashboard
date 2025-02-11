import React, { useEffect } from 'react';
import { useTranslation } from "react-i18next";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import useSaveDraft from "./useSaveDraft";
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { css } from '@emotion/css';
import useConfirmationService from "@core/utilities/useConfirmationService";
import { resetAutoSaveDraft } from "./../../../store/workspaceSlice";
import { useDispatch } from 'react-redux';
import { closeAutoBind  } from '@components/dataModel/autoBind/store/autoBindSlice';
import useSnackBarService from "@core/utilities/useSnackBarService";

const styles = {
  loaderDisplay: css({
    padding: "0 2px 0 2px"
  }),
};

const SaveDraftView = (props) => {
  const { t } = useTranslation();
  const classes = styles;
  const {
    handleSaveDraftClick,
    isDirty,
    buttonLoader,
    initInputValues,
    navigationBlocker,
    customBlocker,
  } = useSaveDraft(props);

  const { displayErrorSnackBar } = useSnackBarService();

  useEffect(() => {
    if (customBlocker.state === "blocked") {
      displaySaveConfirmation({
        message: t("SnackBar.StandardizeConfirmationPopup"), onSubmitCallBackFn: () => { handleConfirmationWindow(customBlocker) }, onSaveCallBackFn: onSaveButtonClicked,
        onCloseCallBackFn: () => { customBlocker.reset() }
      })
    } 
  }, [customBlocker.state]);

  useEffect(() => {
    if (navigationBlocker.state === "blocked") {
      displaySaveConfirmation({
        message: t("SnackBar.StandardizeConfirmationPopup"), onSubmitCallBackFn: () => { handleConfirmationWindow(navigationBlocker) }, onSaveCallBackFn: onSaveButtonClicked,
        onCloseCallBackFn: () => { navigationBlocker.reset() }
      })
    } 
  }, [navigationBlocker.state]);

  const { displaySaveConfirmation } = useConfirmationService();
  const dispatch = useDispatch();

  const handleConfirmationWindow = (blocker) => {
    if(blocker === customBlocker){
      customBlocker.proceed();
    }
    else if(blocker === navigationBlocker){
      navigationBlocker.proceed();
    }
  }

  const onSaveButtonClicked = async () => {
    try {
      dispatch(resetAutoSaveDraft());
      dispatch(closeAutoBind());
      await handleSaveDraftClick(true);
      if (customBlocker && customBlocker.state === "blocked") {
        customBlocker.proceed();
      }
      else if(navigationBlocker && navigationBlocker.state === "blocked"){
        navigationBlocker.proceed();
      }
    } 
    catch (error) {
      // Added this if the Save fails
      displayErrorSnackBar(t("SnackBar.failedSaveDraftMessage"))
    }
  };

  return (
    <HvButtonWrapper {...AccessData.inputPanelAccess}
      andAccess={!isDirty}
      accessType={initInputValues !== null ? AccessType.enablement : AccessType.visibility}
      id="my-draft-button"
      variant="secondarySubtle"
      startIcon={
        buttonLoader ? (
          <HvLoading
            small
            className={classes.loaderDisplay}
          ></HvLoading>) :
          <Save />
      }
      aria-label="Save"
      onClick={handleSaveDraftClick}
    >
      {!buttonLoader && t("Buttons.SaveDraft")}
    </HvButtonWrapper>
  );
};

export default React.memo(SaveDraftView);
