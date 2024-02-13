import React from 'react';
import { makeStyles } from "@mui/styles";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";

import useNewVersionPopup from "./useNewVersionPopup";
import { ICONS } from "@assets/icons/icons";

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper": {
      maxWidth: 500,
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto ",
      marginTop: -4,
      marginRight: -4,
    },
    "& .HvTypography-normalText": {
      fontSize: 14,
      lineHeight: "21px",
    },
    "& .HvDialogActions-spacing": {
      "& :not(:first-child)": {
        marginLeft: 8,
      },
    },
  },
  titleStyle: {
    padding: 16,
    "& .HvDialogTitle-textWithIcon": {
      marginLeft: 4,
    },
  },
  contentStyle: {
    padding: "0px 62px 16px 52px",
  },
  actionStyle: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 16,
  },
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

  return (
    <HvDialog
      className={classes.dialogStyle}
      open={workSpaceSliceInfo?.showVersionPopup}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="cross-newversion"
    >
      <HvDialogTitle
        className={classes.titleStyle}
        id="alert-dialog-title"
        customIcon={<img alt='version-img' src={ICONS.VERSION} />}
      >
        {t("newVersion")}
      </HvDialogTitle>
      <HvDialogContent className={classes.contentStyle}>{`${t("newVersionMsgStartText")} ${t("Version")} ${workSpaceSliceInfo?.majorVersion} ${t("newVersionMsgEndText")}`}</HvDialogContent>
      <HvDialogActions className={classes.actionStyle}>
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
          {t("StartFromBlank")}
        </HvButton>
        <HvButton
          onClick={() => {
            handleCreateVersion(false);
          }}
          id="based-version-btn"
        >
          {`${t("copyVersion")} ${workSpaceSliceInfo?.majorVersion}`}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

export default React.memo(NewVersionPopup);
