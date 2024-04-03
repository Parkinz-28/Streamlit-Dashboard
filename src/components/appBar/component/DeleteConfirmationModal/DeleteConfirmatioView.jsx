import React from "react";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import PropTypes from "prop-types";

import useDeleteConfirmationModal from "./useDeleteConfirmationModal";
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
  deleteButton: {
    backgroundColor: `${theme.hv.palette.accent.acce3}`,
    "&:hover": {
      backgroundColor: `${theme.hv.palette.accent.acce3}`,
    },
  },
}));

const DeleteConfirmationView = (props) => {
  const { t } = useTranslation();
  const { handleClose, deleteRoomHandler } =
    useDeleteConfirmationModal(props);
  const classes = useStyles();
  return (
    <HvDialog
      className={classes.dialogStyle}
      open={props.openDeleteConfirmationModal}
      onClose={props.onClose ? props.onClose : handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      id="delete-confirmation-dialog-cross-btn"
    >
      <HvDialogTitle
        id="alert-dialog-title"
        className={classes.titleStyle}
        customIcon={props.customIcon ? props.customIcon : <img alt="dialog-info" src={ICONS.DELETE}></img>} 
      >
       {props.headingMessage ? props.headingMessage : t("DeleteHallLabel")}
      </HvDialogTitle>
      <HvDialogContent className={classes.contentStyle}>
        {props.message ? props.message : t("DeleteHallMsg")}
      </HvDialogContent>
      <HvDialogActions className={classes.actionStyle}>
        <HvButton
          id="confirmation-dialog-cancel"
          onClick={props.onCancelButtonClick ? props.onCancelButtonClick : handleClose}
          category="ghost"
        >
          {t("Cancel")}
        </HvButton>
        <HvButton
          id="confirmation-dialog-delete"
          onClick={deleteRoomHandler}
          classes={{ primary: classes.deleteButton }}
        >
          {t("Delete")}
        </HvButton>
      </HvDialogActions>
    </HvDialog>
  );
};

DeleteConfirmationView.propTypes = {
    openDeleteConfirmationModal: PropTypes.bool,
    headingMessage: PropTypes.string,
    message : PropTypes.string,
    onCancelButtonClick: PropTypes.func, 
    customIcon: PropTypes.element,
    onClose: PropTypes.func,
};

export default React.memo(DeleteConfirmationView);
