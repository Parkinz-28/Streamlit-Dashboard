import { HvButton } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import useSaveDraft from "./useSaveDraft";
import ConfirmationDialogView from "../../../../../../components/confirmationDialog/ConfimationDialogView";
import { useTranslation } from "react-i18next";
import { COPIEDNOTSAVED } from "../../../../../../core/constants";
import React from 'react';

const SaveDraftView = (props) => {
  const { t } = useTranslation();
  const {
    handleSaveDraftClick,
    handleSaveConfirmation,
    openConfirmationDialog,
    setConfirmationDialog,
  } = useSaveDraft(props);

  return (
    <>
      <HvButton
        id="my-draft-button"
        category="ghost"
        startIcon={<Save />}
        aria-label="Save"
        onClick={handleSaveDraftClick}
        disabled={!props.isDirty}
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
