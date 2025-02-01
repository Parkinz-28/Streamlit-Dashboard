import React from "react";
import {
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";
import { useMutation } from "@apollo/client";
import { Delete } from "@hitachivantara/uikit-react-icons";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { DELETE_STUDY_GROUP } from "@core/services/dataService/studyManagement/mutations";
import PropTypes from "prop-types";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";
import { css } from "@emotion/css";

const styles = {
  groupDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "500px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
  groupActionContentStyle: css({
    padding: "0px 16px 16px 26px",
  }),
  actionButtons: css({
    color: theme.colors.atmo1,
  }),
};

const DeleteGroupView = ({ onClose, groupId }) => {

  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const [deleteStudyGroup] = useMutation(DELETE_STUDY_GROUP,{
    fetchPolicy: 'no-cache',
    onError: () => {
      displayErrorSnackBar(t("SnackBar.DeleteGroupErrorMessage"))
    },
    onCompleted: () => {
      displaySuccessSnackBar(t("SnackBar.GroupDeletedSuccessMessage"))
      handleCancelDialog();
    },
    refetchQueries: [GET_GROUPS_AND_TASKS]
  });

  const handleDeleteGroup = () => {
    deleteStudyGroup({
      variables: {
        "study_resource_group_id": groupId
      }
    });
  };

  const handleCancelDialog = () => {
    onClose();
  };

  return (
    <HvDialog
      disableBackdropClick
      id="deleteGroupDialog"
      open={true}
      onClose={handleCancelDialog}
      className={styles.groupDialogPopUp}
    >
        <HvDialogTitle
          id="config-title"
          customIcon={<Delete />}
        >
          {t("StudyManagement.DeleteGroup")}
        </HvDialogTitle>
        <HvDialogContent id="editGroupActionsDialog" className={styles.groupActionContentStyle}>
            <HvTypography>
              {t("StudyManagement.DeleteGroupMsg")}
            </HvTypography>
        </HvDialogContent>

          <HvDialogActions className={styles.actionButtons}>
            <HvButton
              id="cancel"
              variant="secondaryGhost"
              onClick={handleCancelDialog}
            >
              {t("Buttons.CancelBtnLabel")}
            </HvButton>
            <HvButton
              id="delete"
              variant="negative"
              onClick={handleDeleteGroup}
            >
              {t("Buttons.DeleteBtnLabel")}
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
