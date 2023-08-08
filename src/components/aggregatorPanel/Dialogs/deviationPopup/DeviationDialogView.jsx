import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import useDeviationDialog from "./useDeviationDialog";
import { ICONS } from "../../../../assets/icons/icons";
import { makeStyles } from "@mui/styles";
import { SnackBarView } from "components";
import React from "react";

const useStyles = makeStyles((theme) => ({
  emptyVersionBtnStyle: {
    border: `1px solid ${theme.hv.palette.accent.acce2}`,
    color: theme.hv.palette.accent.acce2,
  },
  deviationMsg: {
    marginLeft: "34px",
    marginRight: "100px"
  },
  warningIcon: {
    width: "18px",
    marginLeft: "5px"
  }
}));
const DeviationDialogView = (props) => {
  const classes = useStyles();
  const { t } = useTranslation();
  const { handleClose, 
    handleOverrideVersion, 
    handleVersionCreation, 
    openSnack,
    handleSnackClose,
    snackMessage,
    variant } =
  useDeviationDialog(props);

  return (
    <HvDialog
      open={props.openDeviationview}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <HvDialogTitle
        id="alert-dialog-title"
        customIcon={<img className={classes.warningIcon} src={ICONS.WARNING} />}
      >
        {t("DeviationTitle")}
      </HvDialogTitle>
      <HvDialogContent className={classes.deviationMsg}>{t("DeviationMsg")}</HvDialogContent>
      <HvDialogContent className={classes.deviationMsg}>{t("DeviationNextMsg")}</HvDialogContent>
      <HvDialogActions>
        <HvButton category="ghost" onClick={handleClose}>
          {t("Cancel")}
        </HvButton>
        <HvButton
          className={classes.emptyVersionBtnStyle}
          onClick={() => {
            handleOverrideVersion();
          }}
          variant="primarySubtle"
        >
          {t("OverrideVersion")}
        </HvButton>
        <HvButton
          onClick={() => {
            handleVersionCreation();
          }}
        >
          {t("CreateNewVersion")}
        </HvButton>
      </HvDialogActions>
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </HvDialog>
  );
};

export default React.memo(DeviationDialogView);
