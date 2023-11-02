import React from 'react';
import { useTranslation } from "react-i18next";
import { HvButton } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";

import useSaveDraft from "./useSaveDraft";
import ConfirmationDialogView from "components/confirmationDialog/ConfimationDialogView";
import { useSelector } from 'react-redux';

const SaveDraftView = (props) => {
  const { t } = useTranslation();
  const {
    handleSaveDraftClick,
    handleSaveConfirmation,
    openConfirmationDialog,
    setConfirmationDialog,
    selectedTaskNodeDetails
  } = useSaveDraft(props);
  const draft = useSelector((store) => store.workSpaceSaveInfo.draft);
  return (
    <>
      <HvButton
        id="my-draft-button"
        category="ghost"
        startIcon={<Save />}
        aria-label="Save"
        onClick={handleSaveDraftClick}
        disabled={!selectedTaskNodeDetails?.Input?.IsInputDirty || draft}
      >
        {t("SaveDraft")}
      </HvButton>
      {openConfirmationDialog && (
        <ConfirmationDialogView
          defaultButton={true}
          onConfirmation={handleSaveConfirmation}
          confirmationMsg={openConfirmationDialog}
          setConfirmationMsg={setConfirmationDialog}
          messageId={t("UnSavedCanvas")}
        />
      )}
    </>
  );
};

export default React.memo(SaveDraftView);
