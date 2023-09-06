import React from 'react';
import { makeStyles } from "@mui/styles";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
  workSpaceSliceInfo
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";

import useNewVersionPopup from "./useNewVersionPopup";
import { ICONS } from "assets/icons/icons";
import { VERSION } from "core/constants";

const useStyles = makeStyles((theme) => ({
  emptyVersionBtnStyle: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    color: theme.hv.palette.accent.acce2,
  },
}));
const NewVersionPopup = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { handleClose, handleCreateVersion, workSpaceSliceInfo } =
    useNewVersionPopup(props);

  /** 
   * getting current version from list all version from  wrorkSpaceSlice 
   * */
  const currentVersionSelected = workSpaceSliceInfo?.allVersions?.find((data) => {
    if (workSpaceSliceInfo?.majorVersion === data.version_num) {
      return data.display_name;
    }
  })
  return (
    <HvDialog
      open={workSpaceSliceInfo?.showVersionPopup}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="cross-newversion"
    >
      <HvDialogTitle
        id="alert-dialog-title"
        customIcon={<img src={ICONS.VERSION} />}
      >
        {t("newVersion")}
      </HvDialogTitle>
      <HvDialogContent>{`${t("newVersionMsgStartText")} ${VERSION}${currentVersionSelected?.display_name} ${t("newVersionMsgEndText")}`}</HvDialogContent>
      <HvDialogActions>
        <HvButton id="cancel-version-btn" category="ghost" onClick={handleClose}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          className={classes.emptyVersionBtnStyle}
          onClick={() => {
            handleCreateVersion(true);
          }}
          variant="primarySubtle"
          id="empty-version-btn"
        >
          {t("emptyVersion")}
        </HvButton>
        <HvButton
          onClick={() => {
            handleCreateVersion(false);
          }}
          id="based-version-btn"
        >
          {" "}
          {`${t("copyVersion")} ${currentVersionSelected?.display_name}`}{" "}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(NewVersionPopup);
