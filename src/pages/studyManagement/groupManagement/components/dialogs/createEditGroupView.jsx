import React, { useMemo } from "react";
import {
  HvInput,
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  theme
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";
import { useMutation, useQuery } from "@apollo/client";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { Add } from "@hitachivantara/uikit-react-icons";
import { useForm, Controller } from "react-hook-form";
import {
  INVALID,
  VALID,
} from "@core/constants";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { CREATE_STUDY_GROUP, UPDATE_STUDY_GROUP } from "@core/services/dataService/studyManagement/mutations";
import PropTypes from "prop-types";
import { ICONS } from "@assets/icons/icons";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";
import { NoSpecialCharacterAndNumberStartRegex } from "@core/utilities/regex";
import { css } from "@emotion/css";

const styles = {
  createGroupDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "500px",
      maxHeight: "95%",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
  editGroupDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "500px",
      maxHeight: "95%",
      borderRadius: 4,
    },
  }),
  groupActionContentStyle: css({
    padding: "0px 16px 16px 16px",
  }),
  actionStyle: css({
    color: theme.colors.atmo1,
  }),
  dialogTitle: css({
    padding: 16,
  }),
};

const CreateEditGroupView = ({ onClose, isEdit, studyId, groupDetails }) => {

  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const appStyles = defaultAppStyles;

  // only calling this query to get the max group order index
  const { data: taskGroupsData } = useQuery(
    GET_GROUPS_AND_TASKS,
    { variables: { studyId } }
  );
  // figuring out what order index to attribute to the new group
  const maxGroupOrderIndex = useMemo(() => Math.max(...(taskGroupsData?.view_study_groups?.map(group => group?.order_by) || [1])), [taskGroupsData]);

  // listing out the existing groups
  const existingGroups = useMemo(() => taskGroupsData?.view_study_groups?.map(group => group.name.toLowerCase()) ?? [] ,[taskGroupsData]);

  const [createNewGroup] = useMutation(CREATE_STUDY_GROUP, {
    fetchPolicy: "network-only",
    onError: (error) => {
      handleGroupCreateUpdateFailureMsg(error);
    },
    onCompleted: () => {
      displaySuccessSnackBar(t("SnackBar.NewGroupSuccess"));
      handleCancelDialog();
    },
    refetchQueries: [GET_GROUPS_AND_TASKS],
  });
  const [updateGroupName] = useMutation(UPDATE_STUDY_GROUP,{
    fetchPolicy: 'network-only',
    onError: (error) => {
      handleGroupCreateUpdateFailureMsg(error);
    },
    onCompleted: () => {
      displaySuccessSnackBar(t("SnackBar.EditGroupSuccess"));
      handleCancelDialog();
    },
    refetchQueries: [GET_GROUPS_AND_TASKS]
  });

  const handleGroupCreateUpdateFailureMsg = (error) => {
    if (error.message === t("StudyManagement.GroupNameConstraintViolation")) {
      displayErrorSnackBar(t("SnackBar.GroupUniquenessViolation"));
    } else {
      displayErrorSnackBar(t("SnackBar.NewGroupFailure"));
    }
  };

  let schemaDetails = {
    groupName: yup
      .string()
      .required(t("StudyManagement.GroupTitleReqMessage"))
      .max(50, t("StudyManagement.GroupLimitErrMessage"))
      .matches(NoSpecialCharacterAndNumberStartRegex, t("StudyManagement.NoSpecialCharacterErrMessage"))
      .trim(),
  };

  const schema = yup.object().shape(schemaDetails);
  
  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    defaultValues:{
      groupName: "",
    },
    resolver: yupResolver(schema),
  });

  const handleCancelDialog = () => {
    reset();
    onClose();
  };

  const onSubmit = async (group) => {
    if (existingGroups?.includes(group.groupName.toLowerCase())) {
      displayErrorSnackBar(t("SnackBar.GroupUniquenessViolation"));
      return
    }
    if(isEdit){
      await updateGroupName({
        variables: {
          "study_resource_group_id": groupDetails.groupId,
          "study_resource_group": {
            "name": group.groupName
          }
        }
      });
    }else{
      createNewGroup({
        variables: {
          objects: [{
            "study_id": studyId,
            "order_by": maxGroupOrderIndex + 1,
            "name": group.groupName
          }]
        }
      });
    }
  }

  return (
    <HvDialog
      disableBackdropClick
      id="groupActionDialog"
      open={true}
      onClose={handleCancelDialog}
      className={isEdit ? styles.editGroupDialogPopUp : styles.createGroupDialogPopUp}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
      >
        <HvDialogTitle id="config-title" className={styles.dialogTitle} customIcon={ isEdit? <img alt="folder-icon" src={ICONS.FOLDER} /> : <Add />}>
          { isEdit ? t("StudyManagement.GroupTitle") : t("StudyManagement.NewGroupTitle")}
        </HvDialogTitle>
        <HvDialogContent id="newGroupDialog" className={styles.groupActionContentStyle}>
          <HvGrid item>
            <Controller
              control={control}
              name="groupName"
              inputProps={{ autoComplete: "off" }}
              rules={{
                required: true
              }}
              render={({ field: { name } }) => (
                <HvInput
                  name={name}
                  id={name}
                  label={t("StudyManagement.GroupName")}
                  placeholder={t("Placeholders.EnterText")}
                  type="text"
                  disableClear
                  defaultValue={isEdit ? groupDetails.groupName : ""}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  onChange={(e) => {
                    setValue(name, e.target.value, { shouldValidate: true });
                  }}
                  onBlur={(_, value) => {
                    setValue(name, value);
                  }}
                  className={appStyles.inputDefaultStyle}
                />
              )}
            />
          </HvGrid>
        </HvDialogContent>
        <HvDialogActions className={styles.actionStyle}>
          { !isEdit ? <HvButton
            id="cancel"
            variant="secondaryGhost"
            onClick={handleCancelDialog}
          >
            {t("Buttons.CancelBtnLabel")}
          </HvButton> : null }
          <HvButton id="apply" variant="primary" type="submit" onClick={handleSubmit}>
            {t("Buttons.SubmitBtnLabel")}
          </HvButton>
        </HvDialogActions>
      </form>
    </HvDialog>
  );
};

CreateEditGroupView.propTypes = {
  onClose: PropTypes.func, 
  groupDetails: PropTypes.object,
  isEdit: PropTypes.bool, 
  studyId: PropTypes.number,
};

export default CreateEditGroupView;
