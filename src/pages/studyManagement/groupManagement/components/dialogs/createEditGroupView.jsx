import React, { useMemo } from "react";
import {
  HvInput,
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";
import { useMutation, useQuery } from "@apollo/client";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { Add, Group } from "@hitachivantara/uikit-react-icons";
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
import styles from "@pages/studyManagement/styles";
import { GET_GROUPS_AND_TASKS } from "@core/services/dataService/studyManagement/queries";

const CreateEditGroupView = ({ onClose, isEdit, studyId, groupId }) => {

  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const classes = styles(isEdit);
  const appStyles = defaultAppStyles;

  // only calling this query to get the max gorup orer index
  const { data: taskGroupsData } = useQuery(
    GET_GROUPS_AND_TASKS,
    { variables: { studyId } }
  );
  // figuring out what order index to attribute to the new group
  const maxGroupOrderIndex = useMemo(() => taskGroupsData?.view_study_groups[taskGroupsData?.view_study_groups.length - 1]?.orderby || 1, [taskGroupsData]);

  const [createNewGroup] = useMutation(CREATE_STUDY_GROUP,{
    fetchPolicy: 'network-only',
    onError: (error) => {
      if(error.message === t("StudyManagement.GroupNameConstraintViolation")){
        displayErrorSnackBar(t("StudyManagement.Group_UniquenessViolationMsg"));
      }
      displayErrorSnackBar(t("StudyManagement.NewGroupFailureToast"));
    },
    refetchQueries: [GET_GROUPS_AND_TASKS]
  },
);
  const [updateGroupName] = useMutation(UPDATE_STUDY_GROUP,{
    fetchPolicy: 'network-only',
    onError: () => {
      displayErrorSnackBar(t("StudyManagement.EditGroupFailureToast"));
    },
    refetchQueries: [GET_GROUPS_AND_TASKS]
  });


  let schemaDetails = {
    groupName: yup
      .string()
      .required(t("StudyManagement.GroupTitleReqMessage"))
      .max(50, t("StudyManagement.GroupLimitErrMessage"))
      .matches(/^[A-Za-z][A-Za-z0-9 ]*$/, t("StudyManagement.NoSpecialCharacterErrMessage"))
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
    if(isEdit){
      await updateGroupName({
        variables: {
          "study_resource_group_id": groupId,
          "study_resource_group": {
            "name": group.groupName
          }
        }
      }).then(() => {
        displaySuccessSnackBar(t("StudyManagement.EditGroupSuccessToast"))
        handleCancelDialog();
      })
      .catch(() => {
        onClose();
      })

    }else{
      createNewGroup({
        variables: {
          objects: [{
            "study_id": studyId,
            "order_by": maxGroupOrderIndex + 1,
            "name": group.groupName
          }]
        }
      })
      .then(() =>{
        displaySuccessSnackBar(t("StudyManagement.NewGroupSuccessToast"))
        handleCancelDialog();
      })
      .catch(() => {
        onClose();
      })
    }
  }

  return (
    <HvDialog
      disableBackdropClick
      id="groupActionDialog"
      open={true}
      onClose={handleCancelDialog}
      className={classes.groupActionDialogPopUp}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        autoComplete="off"
      >
        <HvDialogTitle id="config-title" customIcon={ isEdit? <Group/> : <Add />}>
          { isEdit ? t("StudyManagement.EditGroup") : t("StudyManagement.GroupName")}
        </HvDialogTitle>
        <HvDialogContent id="newGroupDialog" className={classes.groupActionContentStyle}>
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
                  placeholder={t("Placeholders.DescriptionAreaPlaceHolder")}
                  type="text"
                  disableClear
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
        <HvDialogActions className={classes.actionStyle}>
          { !isEdit ? <HvButton
            id="cancel"
            variant="secondaryGhost"
            onClick={handleCancelDialog}
          >
            {t("Cancel")}
          </HvButton> : null }
          <HvButton id="apply" variant="primary" type="submit" onClick={handleSubmit}>
            {t("Submit")}
          </HvButton>
        </HvDialogActions>
      </form>
    </HvDialog>
  );
};

CreateEditGroupView.propTypes = {
  onClose: PropTypes.func, 
  groupId: PropTypes.number,
  isEdit: PropTypes.bool, 
  studyId: PropTypes.number,
};

CreateEditGroupView.defaultProps = {
  isEdit: false,
};

export default CreateEditGroupView;
