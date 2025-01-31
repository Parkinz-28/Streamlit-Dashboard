import React from "react";
import {
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";
import { useMutation } from "@apollo/client";
import { Delete } from "@hitachivantara/uikit-react-icons";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { DELETE_STUDY_GROUP } from "@core/services/dataService/studyManagement/mutations";
import PropTypes from "prop-types";
import styles from "../../../styles";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";

const DeleteGroupView = ({ onClose, groupId }) => {

  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const classes = styles();

  const [deleteStudyGroup] = useMutation(DELETE_STUDY_GROUP,{
    fetchPolicy: 'no-cache',
    onError: () => {
      displayErrorSnackBar(t("StudyManagement.ErrorMsgGroupDelete"))
    },
    refetchQueries: [GET_GROUPS_AND_TASKS]
  });

  const handleDeleteGroup = () => {
    deleteStudyGroup({
      variables: {
        "study_resource_group_id": groupId
      }
    }).then(() => {
      displaySuccessSnackBar(t("StudyManagement.GroupDeleted"))
      handleCancelDialog();
    })
  }

  const handleCancelDialog = () => {
    onClose();
  };

  return (
    <HvDialog
      disableBackdropClick
      id="deleteGroupDialog"
      open={true}
      onClose={handleCancelDialog}
      className={`${classes.groupDialogPopUp} ${classes.dialogStyle}`}
    >
        <HvDialogTitle
          id="config-title"
          customIcon={<Delete />}
        >
          {t("StudyManagement.DeleteGroup")}
        </HvDialogTitle>
        <HvDialogContent id="editGroupActionsDialog" className={classes.groupActionContentStyle}>
            <HvTypography>
              {t("StudyManagement.DeleteGroupMsg")}
            </HvTypography>
        </HvDialogContent>

          <HvDialogActions className={classes.actionButtons}>
            <HvButton
              id="cancel"
              variant="secondaryGhost"
              onClick={handleCancelDialog}
            >
              {t("Cancel")}
            </HvButton>
            <HvButton
              id="delete"
              variant="negative"
              onClick={handleDeleteGroup}
            >
              {t("Delete")}
            </HvButton>
          </HvDialogActions>
    </HvDialog>
  );
};

DeleteGroupView.propTypes = {
  onClose: PropTypes.func, 
  groupId: PropTypes.number, 
};

export default React.memo(DeleteGroupView);
