import React from "react";
import {
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { useMutation } from "@apollo/client";
import { t } from "i18next";
import { Info } from "@hitachivantara/uikit-react-icons";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { UPDATE_COMPUTING_TASK_DECOMMISSIONED_STATUS } from "@core/services/dataService/studyManagement/tasks/mutations";
import PropTypes from "prop-types";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";
import { css } from "@emotion/css";

const styles = {
  statusChangeDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "500px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
  taskActionContentStyle: css({
    padding: "0px 16px 16px 56px !important",
  }),
  actionButtons: css({
    color: theme.colors.atmo1,
  }),
};

const TaskStatusUpdateView = ({ onClose, newState, taskId }) => {

  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [updateTaskDecommissionStatus] = useMutation(UPDATE_COMPUTING_TASK_DECOMMISSIONED_STATUS,{
    fetchPolicy: 'no-cache',
    onError: () => {
      displayErrorSnackBar(t("SnackBar.TaskStatusError"));
    },
    onCompleted: () => {
      newState === 'active' ? displaySuccessSnackBar(t("SnackBar.TaskActivationSuccess")) : displaySuccessSnackBar(t("SnackBar.TaskDecommissionSuccess"));
      handleCancelDialog();
    },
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
    });
  };

  return (
      <HvDialog
        disableBackdropClick
        id="taskStatusChangeDialog"
        open={true}
        onClose={handleCancelDialog}
        className={styles.statusChangeDialogPopUp}
      >
          <HvDialogTitle
            id="config-title"
            customIcon={<Info />}
          >
            {newState === 'active' ? t("StudyManagement.ActivateTaskDialogTitle") : t("StudyManagement.DecommissionTaskDialogTitle")}
          </HvDialogTitle>
          <HvDialogContent id="newProjectDetailsDialog" className={styles.taskActionContentStyle}>
              <HvGrid item>
                <HvGrid item>
                    <HvTypography>
                        {newState === 'active' ? t("StudyManagement.ActivateTaskDialogContent") : t("StudyManagement.DecommissionTaskDialogContent")}
                    </HvTypography>
                </HvGrid>
              </HvGrid>
          </HvDialogContent>
            <HvDialogActions className={styles.actionButtons}>
              <HvButton
                id="cancel"
                variant="secondaryGhost"
                onClick={handleCancelDialog}
              >
                {t("Buttons.CancelBtnLabel")}
              </HvButton>
                <HvButton id="apply" variant={newState === 'active' ? "primary": "negative" } onClick={handleSubmit}>
                {newState === 'active' ? t("Buttons.ActivateBtnLabel") : t("Buttons.DecommissionedBtnLabel")}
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
