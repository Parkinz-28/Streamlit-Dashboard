import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import {
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { User } from "@hitachivantara/uikit-react-icons";
import useRevokeMember from "./useRevokeMember";
import SnackBarView from "../../snackBar/SnackBarView";

const useStyles = makeStyles((theme) => ({
  headerText: {
    fontWeight: "600",
    lineHeight: "26px",
    letterSpacing: "0.36px",
  },
  SubWrapper: {
    width: "370px",
  },
  subText: {
    letterSpacing: "0.36px",
    textTransform: "inherit",
    lineHeight: "20px",
  },
  modalWidth: {
    width: "429px",
    overflowX: "hidden",
  },
}));

function RevokeMemberDialogView(props) {
  const {
    handleRevoke,
    snackMessage,
    handleSnackClose,
    variant,
    openSnack,
    getRolesByTitleCase,
    handleCancelDialog,
  } = useRevokeMember(props);
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <>
      <HvDialog
        disableBackdropClick
        id="revokeMember"
        open={props.openDialog}
        classes={{ paper: styling.modalWidth }}
        onClose={handleCancelDialog}
      >
        <HvDialogTitle customIcon={<User />} className={styling.headerText}>
          {t("RevokePermission")}
        </HvDialogTitle>
        <HvDialogContent className={styling.SubWrapper} indentContent>
          <HvTypography
            className={styling.subText}
            variant="sectionTitle"
          >{`${t("Revoke")} ${props.rowValue.name} ${t(
            "From"
          )} ${getRolesByTitleCase(props.rowValue.role)}s?`}</HvTypography>
        </HvDialogContent>
        <HvDialogActions>
          <HvButton id="close" category="ghost" onClick={handleCancelDialog}>
            {t("Cancel")}
          </HvButton>
          <HvButton
            id="Revoke"
            category="primary"
            onClick={() => handleRevoke(props.rowValue)}
          >
            {t("Revoke")}
          </HvButton>
        </HvDialogActions>
      </HvDialog>
      <SnackBarView
        openSnack={openSnack}
        handleSnackClose={handleSnackClose}
        snackMessage={snackMessage}
        variant={variant}
      />
    </>
  );
}

export default RevokeMemberDialogView;
