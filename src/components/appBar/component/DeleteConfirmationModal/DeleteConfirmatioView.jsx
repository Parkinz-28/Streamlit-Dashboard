import React from "react";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvButton,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

import useDeleteConfirmationModal from "./useDeleteConfirmationModal";
import { ICONS } from "@assets/icons/icons";
import styles from "@components/confirmationDialog/styles";

const DeleteConfirmationView = (props) => {
  const { t } = useTranslation();
  const { handleClose, deleteRoomHandler } =
    useDeleteConfirmationModal(props);
  const classes = styles;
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
       {props.headingMessage ? props.headingMessage : t("DeleteConfirmationView.DeleteHallLabel")}
      </HvDialogTitle>
      <HvDialogContent className={classes.contentStyle}>
        {props.message ? props.message : t("DeleteConfirmationView.DeleteHallMsg")}
      </HvDialogContent>
      <HvDialogActions className={classes.actionStyle}>
        <HvButton
          id="confirmation-dialog-cancel"
          onClick={props.onCancelButtonClick ? props.onCancelButtonClick : handleClose}
          variant="secondaryGhost"
        >
          {t("Buttons.Cancel")}
        </HvButton>
        <HvButton
          id="confirmation-dialog-delete"
          onClick={deleteRoomHandler}
          variant="negative"
        >
          {t("Global.Delete")}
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
