import React from 'react';
import { useTranslation } from "react-i18next";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import useSaveDraft from "./useSaveDraft";
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { css } from '@emotion/css';
import useConfirmationService from "@core/utilities/useConfirmationService";
import { setSelectedNodeDetails, controlPanelClose, setControlPanelDirty, resetAutoSaveDraft } from "./../../../store/workspaceSlice";
import {setWorkspaceId } from "@pages/workflowManagement/workspaceManagementSlice";
import { setAggregatorPanelDirty } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { useDispatch } from 'react-redux';
import { SELECTED_VERSION, NO_STORAGE_VERSION} from "@core/constants";
import { closeAutoBind  } from '@components/dataModel/autoBind/store/autoBindSlice';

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
    blocker
  } = useSaveDraft(props);

  const { displaySaveConfirmation } = useConfirmationService();
  const dispatch = useDispatch();

  const handleConfirmationWindow = () => {
    blocker.proceed();
    // Added the below set dispatch because when switching the study the screen got broke out so added it temporarily
    dispatch(controlPanelClose()); 
    dispatch(setSelectedNodeDetails({}));
    dispatch(setAggregatorPanelDirty(false));    
    dispatch(setControlPanelDirty(false));
    sessionStorage.setItem(SELECTED_VERSION, NO_STORAGE_VERSION);
    dispatch(setWorkspaceId(null));
  }

  const onSaveButtonClicked = async () => {
    try {
      dispatch(resetAutoSaveDraft());
      dispatch(closeAutoBind());
      await handleSaveDraftClick(true);
      if (blocker.state === "blocked") {
        blocker.proceed();
      }
    } 
    catch (error) {
      blocker.reset();
    }
  };

  return (
    <>
    <span>{blocker.state}</span>
    <span> {buttonLoader ? (
      <span>True</span>
    ) : (<span>False</span>)} </span>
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
          {blocker.state === "blocked" ? (
            displaySaveConfirmation({ message: t("SnackBar.StandardizeConfirmationPopup"), onSubmitCallBackFn: () => { handleConfirmationWindow()}, onSaveCallBackFn: onSaveButtonClicked,
            onCloseCallBackFn: () => { blocker.reset()}})
      ) : null}</>
  );
};

export default React.memo(SaveDraftView);
