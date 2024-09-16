import React from 'react';
import { useTranslation } from "react-i18next";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import useSaveDraft from "./useSaveDraft";
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';

const useStyles = makeStyles((theme) => ({
  loaderDisplay: {
    padding: "0 2px 0 2px"
  },
  saveDraft: {
    marginRight: "7px",
    border: `1px solid ${theme.hv.palette.accent.acce1}`
  },
}));

const SaveDraftView = (props) => {
  const { t } = useTranslation();
  const classes = useStyles();
  const {
    handleSaveDraftClick,
    isDirty,
    buttonLoader
  } = useSaveDraft(props);

  return (
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        andAccess={!isDirty}
        accessType={AccessType.visibility}
        id="my-draft-button"
        category="secondary"
        className={classes.saveDraft}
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
       {!buttonLoader && t("SaveDraft")}
      </HvButtonWrapper>
  );
};

export default React.memo(SaveDraftView);
