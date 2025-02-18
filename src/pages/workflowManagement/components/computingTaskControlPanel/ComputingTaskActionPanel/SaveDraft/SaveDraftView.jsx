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
    actionBlocker
  } = useSaveDraft(props);

  const { displayErrorSnackBar } = useSnackBarService();



  useEffect(() => {
    let triggeredBlocker;
    if (navigationBlocker.state === 'blocked') { triggeredBlocker = navigationBlocker; }
    if (actionBlocker.state === 'blocked') { triggeredBlocker = actionBlocker; }
    if (!triggeredBlocker) { return; }

    displaySaveConfirmation({
      titleId: t("ControlPanel.SaveDraft"),
      message: t("SnackBar.StandardizeConfirmationPopup"), 
      onSubmitCallBackFn: () => { triggeredBlocker.proceed() }, 
      onSaveCallBackFn: async () => { await saveBeforeProceeding(triggeredBlocker) },
      onCloseCallBackFn: () => { triggeredBlocker.reset() }
    });
  }, [actionBlocker.state, navigationBlocker.state]);

  const { displaySaveConfirmation } = useConfirmationService();
  const dispatch = useDispatch();


  const saveBeforeProceeding = async (blocker) => {
    try {
      dispatch(resetAutoSaveDraft());
      dispatch(closeAutoBind());
      await handleSaveDraftClick(true);
      // TO-DO what if graphql responese contains an ERROR ???
      blocker.proceed();
    } 
    catch (error) {
      // Added this if the Save fails
      displayErrorSnackBar(t("SnackBar.failedSaveDraftMessage"));
      throw new Error(error);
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
