import React from "react";
import {
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { useMutation } from "@apollo/client";
import { t } from "i18next";
import { Info } from "@hitachivantara/uikit-react-icons";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { UPDATE_COMPUTING_TASK_DECOMMISSIONED_STATUS } from "@core/services/dataService/studyManagement/tasks/mutations";
import PropTypes from "prop-types";
import styles from "@pages/studyManagement/styles";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";

const TaskStatusUpdateView = ({ onClose, newState, taskId }) => {

  const classes = styles();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [updateTaskDecommissionStatus] = useMutation(UPDATE_COMPUTING_TASK_DECOMMISSIONED_STATUS,{
    fetchPolicy: 'no-cache'
  });

  const handleCancelDialog = () => {
    onClose();
  };

  const handleSubmit = () => {
    updateTaskDecommissionStatus({
      variables: {
        "taskId": taskId,
        "object": {
          "is_decommisioned": newState === 'decommissioned'
        }
      },
      refetchQueries: [GET_GROUPS_AND_TASKS]
    }).then(() => {
      newState === 'active' ? displaySuccessSnackBar(t("StudyManagement.TaskActivationMsg")) : displaySuccessSnackBar(t("StudyManagement.TaskDecommissionMsg"));
      onClose();
    })
    .catch(() => {
      displayErrorSnackBar(t("StudyManagement.ErrorMsgTaskStatus"))
      onClose();
    })
  }

  return (
      <HvDialog
        disableBackdropClick
        id="taskActionDialog"
        open={true}
        onClose={handleCancelDialog}
        className={`${classes.groupDialogPopUp} ${classes.dialogStyle}`}
      >
          <HvDialogTitle
            id="config-title"
            customIcon={<Info />}
          >
            {newState === 'active' ? t("StudyManagement.ActivateTaskDialogTitle") : t("StudyManagement.DecommissionTaskDialogTitle")}
          </HvDialogTitle>
          <HvDialogContent id="newProjectDetailsDialog" className={classes.taskActionContentStyle}>
              <HvGrid item>
                <HvGrid item>
                    <HvTypography>
                        {newState === 'active' ? t("StudyManagement.ActivateTaskDialogContent") : t("StudyManagement.DecommissionTaskDialogContent")}
                    </HvTypography>
                </HvGrid>
              </HvGrid>
          </HvDialogContent>
            <HvDialogActions className={classes.actionButtons}>
              <HvButton
                id="cancel"
                variant="secondaryGhost"
                onClick={handleCancelDialog}
              >
                {t("Cancel")}
              </HvButton>
                <HvButton id="apply" variant={newState === 'active' ? "primary": "negative" } onClick={handleSubmit}>
                {newState === 'active' ? t("StudyManagement.ActivateButtonLabel") : t("StudyManagement.DecommissionedButtonLabel")}
              </HvButton>          
            </HvDialogActions>
      </HvDialog>
  );
};

TaskStatusUpdateView.propTypes = {
  onClose: PropTypes.func, 
  newState: PropTypes.string,
  taskId: PropTypes.number,
};

export default TaskStatusUpdateView;
