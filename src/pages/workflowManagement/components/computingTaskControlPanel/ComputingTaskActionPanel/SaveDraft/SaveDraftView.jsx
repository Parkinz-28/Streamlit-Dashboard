import React from 'react';
import { useTranslation } from "react-i18next";
import { HvButton, HvLoading } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import useSaveDraft from "./useSaveDraft";
import ConfirmationDialogView from "@components/confirmationDialog/ConfimationDialogView";

const useStyles = makeStyles((theme) => ({
  loaderDisplay: {
    padding: "0 2px 0 2px"
  }
}));

const SaveDraftView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const {
    handleSaveDraftClick,
    handleSaveConfirmation,
    openConfirmationDialog,
    setConfirmationDialog,
    selectedTaskNodeDetails,
    buttonLoader
  } = useSaveDraft(props);

  return (
    <>
      <HvButton
        id="my-draft-button"
        category="ghost"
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
        disabled={!selectedTaskNodeDetails?.Input?.IsInputDirty}
      >
       {!buttonLoader && t("SaveDraft")}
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
