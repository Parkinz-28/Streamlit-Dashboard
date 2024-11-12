import React from 'react';
import { useTranslation } from "react-i18next";
import { HvLoading, theme } from "@hitachivantara/uikit-react-core";
import { Save } from "@hitachivantara/uikit-react-icons";
import useSaveDraft from "./useSaveDraft";
import { HvButtonWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import { css } from '@emotion/css';

const styles = {
  loaderDisplay: css({
    padding: "0 2px 0 2px"
  }),
  saveDraft: css({
    marginRight: "7px",
    border: `1px solid ${theme.colors.secondary}`
  }),
};

const SaveDraftView = (props) => {
  const { t } = useTranslation();
  const classes = styles;
  const {
    handleSaveDraftClick,
    isDirty,
    buttonLoader
  } = useSaveDraft(props);

  return (
      <HvButtonWrapper {...AccessData.inputPanelAccess}
        andAccess={!isDirty}
        accessType={AccessType.enablement}
        id="my-draft-button"
        variant="secondarySubtle"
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
