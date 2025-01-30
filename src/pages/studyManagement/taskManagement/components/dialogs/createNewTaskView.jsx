import React, { useEffect, useMemo, useState } from "react";
import {
  HvInput,
  HvButton,
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  HvDropdown,
} from "@hitachivantara/uikit-react-core";
import { Add } from "@hitachivantara/uikit-react-icons";
import { useForm, Controller } from "react-hook-form";
import { useQuery, useMutation } from "@apollo/client";
import { GET_ENVIRONMENTS } from "@core/services/dataService/shared/queries";
import {
  GET_GROUPS,
  GET_CONFIGURATION_TYPES,
  GET_GROUPS_AND_TASKS,
} from "@core/services/dataService/studyManagement/queries";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { INVALID, VALID, STUDY_MANAGEMENT } from "@core/constants";
import { useTranslation } from "react-i18next";
import FileUploaderView from "@components/fileUploader/FileuploaderView";
import { getExecutablesList } from "@core/services/executionService/executablesList";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useMsal } from "@azure/msal-react";
import { CREATE_NEW_TASK } from "@core/services/dataService/studyManagement/tasks/mutations";
import {
  NoSpecialCharacterAndNumberStartRegex,
  VersionInputRegex,
} from "@core/utilities/regex";
import { getTaskFormData } from "../../utils";
import PropTypes from "prop-types";
import styles from "@pages/studyManagement/styles";

const CreateNewTaskView = ({ onClose, study }) => {
  const { instance } = useMsal();
  const { t } = useTranslation();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [isDirty, setIsDirty] = useState({ input: false, output: false });
  const [executableList, setExecutableList] = useState([]);
  const [uploadErrors, setUploadErrors] = useState({
    input: false,
    output: false,
  });
  const [dataModelFileName, setDataModelFileName] = useState({
    input: "",
    output: "",
  });
  const { data: groupsData } = useQuery(GET_GROUPS, {
    variables: { studyId: study.id },
  });
  const { data: environmentsData } = useQuery(GET_ENVIRONMENTS);
  const { data: configurationsData } = useQuery(GET_CONFIGURATION_TYPES);
  const [createNewTask] = useMutation(CREATE_NEW_TASK, {
    fetchPolicy: "no-cache",
    onError: () => {
      displayErrorSnackBar(t("StudyManagement.NewTaskFailureToast"));
    },
    refetchQueries: [GET_GROUPS_AND_TASKS],
  });

  const groupsList = useMemo(
    () =>
      groupsData?.view_study_groups.map((data) =>
        getTaskFormData(data, "group")
      ),
    [groupsData]
  );
  const configurationsList = useMemo(() => {
    const newConfigurationList =
      configurationsData?.configuration_station?.map((data, index) =>
        getTaskFormData(data, "configuration", index)
      ) || [];
    return [
      { label: "All", value: "All", selected: true },
      ...newConfigurationList,
    ];
  }, [configurationsData]);
  const environmentsList = useMemo(() => {
    const newEnvironmentsList =
      environmentsData?.environment?.map((data) =>
        getTaskFormData(data, "environment")
      ) || [];
    return [
      { label: "All", value: "All", selected: true },
      ...newEnvironmentsList,
    ];
  }, [environmentsData]);

  const classes = styles();

  useEffect(() => {
    const getExecutablesData = async () => {
      const data = await getToken(instance, utilityServiceApiRequest);
      const token = data?.accessToken;
      const newExecutableList = await getExecutablesList(token);
      if (newExecutableList?.data) {
        const executableList = newExecutableList.data.map((data) => ({
          label: data,
        }));
        setExecutableList(executableList);
      }
    };
    
    getExecutablesData();
  }, []);

  const schema = yup.object().shape({
    groupName: yup.string().required(t("StudyManagement.GroupReqMessage")),
    taskName: yup
      .string()
      .required(t("StudyManagement.TaskNameReqMessage"))
      .matches(
        NoSpecialCharacterAndNumberStartRegex,
        t("StudyManagement.NoSpecialCharacterErrMessage")
      )
      .max(50, t("StudyManagement.TaskNameLimitErrMessage")),
    description: yup
      .string()
      .max(250, t("StudyManagement.TaskDescriptionLimitErrMessage")),
    executable: yup
      .string()
      .required(t("StudyManagement.ExecutableReqMessage")),
    version: yup
      .string()
      .required(t("StudyManagement.VersionReqMessage"))
      .matches(VersionInputRegex, t("StudyManagement.VersionErrMessage")),
    inputDataModel: yup
      .mixed()
      .nonNullable()
      .required(t("StudyManagement.UploadInputDataModel")),
    outputDataModel: yup
      .mixed()
      .nonNullable()
      .required(t("StudyManagement.UploadOutputDataModel")),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      groupName: "",
      taskName: "",
      revision: "1.0.0",
      description: "",
      configuration: "All",
      environment: "All",
      executable: "",
      version: "",
      inputDataModel: null,
      outputDataModel: null,
    },
  });

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  const onSubmit = (data) => {
    const newTaskData = {
      in_executable_type: STUDY_MANAGEMENT.ExecutableType,
      in_computing_executable_filepath: data.executable,
      in_input_data_model_name: dataModelFileName.input,
      in_output_data_model_name: dataModelFileName.output,
      in_revision: data.revision,
      in_study_short_name: study.shortName,
      in_study_resource_group_name: data.groupName,
      in_task_description: data.description,
      in_task_name: data.taskName,
      in_task_version: data.version,
      in_task_configuration:
        data.configuration === "All" ? "" : data.configuration,
      in_task_enviromment: data.environment === "All" ? "" : data.environment,
      input_data_model_jsonb: data.inputDataModel,
      output_data_model_jsonb: data.outputDataModel,
    };
    createNewTask({
      variables: newTaskData,
    }).then(() => {
      displaySuccessSnackBar(t("StudyManagement.NewTaskSuccessToast"));
      handleCancelDialog();
    });
  };

  const handleCancelDialog = () => {
    reset();
    onClose();
  };

  const handleFileUpload = (file, type, onChange) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsedData = JSON.parse(e.target.result);
        setValue(type, parsedData, { shouldValidate: true });
        onChange(parsedData);
        setUploadErrors((prev) => ({ ...prev, [type]: false }));
        setDataModelFileName((prev) => ({ ...prev, [type]: file.name }));
      } catch (error) {
        setValue(type, null, { shouldValidate: true });
        setIsDirty((prev) => ({ ...prev, [type]: true }));
        setUploadErrors((prev) => ({ ...prev, [type]: true }));
      }
    };
    reader.readAsText(file);
  };

  return (
    <HvDialog
      disableBackdropClick
      id="taskDialog"
      open={true}
      className={classes.taskDialogPopUp}
    >
      <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        <HvDialogTitle
          id="config-title"
          className={classes.dialogTitle}
          customIcon={<Add />}
        >
          {t("StudyManagement.NewComputingTask")}
        </HvDialogTitle>
        <HvDialogContent
          id="newTaskDetailsDialog"
          className={classes.taskContentScrollStyle}
        >
          <HvGrid spacing={0} item>
            <Controller
              control={control}
              name="groupName"
              render={({ field: { name } }) => (
                <HvDropdown
                  id={name}
                  label={t("StudyManagement.GroupRequiredLabel")}
                  classes={{ rootList: classes.dropDownList }}
                  values={groupsList}
                  showSearch
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  onChange={(selection) => {
                    const value = selection?.label;
                    setValue(name, value, { shouldValidate: true });
                  }}
                />
              )}
            />
          </HvGrid>
          <HvGrid container spacing={1} className={classes.dialogInputs}>
            <HvGrid item md={10}>
              <Controller
                control={control}
                name="taskName"
                render={({ field: { name } }) => (
                  <HvInput
                    id={name}
                    label={t("StudyManagement.TaskNameRequiredLabel")}
                    name={name}
                    placeholder={t("StudyManagement.TaskName")}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    disableClear
                    onChange={(e) => {
                      setValue(name, e.target.value, { shouldValidate: true });
                    }}
                    onBlur={(_, value) => {
                      setValue(name, value);
                    }}
                    className={classes.inputDefaultStyle}
                  />
                )}
              />
            </HvGrid>
            <HvGrid item md={2}>
              <Controller
                control={control}
                name="revision"
                render={({ field: { name } }) => (
                  <HvInput
                    id={name}
                    label={t("StudyManagement.Revision")}
                    placeholder="1"
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    className={classes.inputDefaultStyle}
                    value={"1.0.0"}
                    disabled
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={classes.dialogInputs}>
            <HvGrid item md={12}>
              <Controller
                control={control}
                name="description"
                render={({ field: { name } }) => (
                  <HvInput
                    id={name}
                    label={t("Global.DescriptionAreaLabel")}
                    placeholder={t(
                      "StudyManagement.TaskDescriptionPlaceHolder"
                    )}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    disableClear
                    className={classes.inputDefaultStyle}
                    onChange={(e) => {
                      setValue(name, e.target.value, { shouldValidate: true });
                    }}
                    onBlur={(_, value) => {
                      setValue(name, value);
                    }}
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={classes.dialogInputs}>
            <HvGrid item md={6}>
              <Controller
                control={control}
                name="configuration"
                render={({ field: { name } }) => (
                  <HvDropdown
                    id={name}
                    label={t("Global.Configuration")}
                    name={name}
                    showSearch
                    classes={{ rootList: classes.dropDownList }}
                    values={configurationsList}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    onChange={(selection) => {
                      const value = selection?.label;
                      setValue(name, value, { shouldValidate: true });
                    }}
                  />
                )}
              />
            </HvGrid>
            <HvGrid item md={6}>
              <Controller
                control={control}
                name="environment"
                render={({ field: { name } }) => (
                  <HvDropdown
                    id={name}
                    label={t("Projects.Environment")}
                    name={name}
                    showSearch
                    classes={{ rootList: classes.dropDownList }}
                    values={environmentsList}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    onChange={(selection) => {
                      const value = selection?.label;
                      setValue(name, value, { shouldValidate: true });
                    }}
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={classes.dialogInputs}>
            <HvGrid item md={8}>
              <Controller
                control={control}
                name="executable"
                render={({ field: { name } }) => (
                  <HvDropdown
                    id={name}
                    label={t("StudyManagement.ExecutableRequiredLabel")}
                    name={name}
                    classes={{ rootList: classes.dropDownList }}
                    values={executableList}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    showSearch
                    onChange={(selection) => {
                      const value = selection?.label;
                      setValue(name, value, { shouldValidate: true });
                    }}
                  />
                )}
              />
            </HvGrid>
            <HvGrid item md={4}>
              <Controller
                control={control}
                name="version"
                render={({ field: { name } }) => (
                  <HvInput
                    id={name}
                    label={t("StudyManagement.VersionRequiredLabel")}
                    placeholder={t("StudyManagement.TaskVersionPlaceHolder")}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    onChange={(e) => {
                      setValue(name, e.target.value, { shouldValidate: true });
                    }}
                    disableClear
                    className={classes.inputDefaultStyle}
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid className={classes.dialogInputs}>
            <Controller
              control={control}
              name="inputDataModel"
              render={({ field: { onChange, name } }) => (
                <FileUploaderView
                  fileType={name}
                  onFilesAdded={(file) =>
                    handleFileUpload(file, "input", onChange)
                  }
                  isFileError={uploadErrors.input}
                  isDirty={isDirty.input}
                  setIsDirty={(value) =>
                    setIsDirty((prev) => ({ ...prev, input: value }))
                  }
                  fileExtensions={t("StudyManagement.JSONFileType")}
                  fileNumberLimit={1}
                  maxFileSizeInMB={4}
                  dropzone={t("StudyManagement.InputDataModelDropzone")}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                />
              )}
            />
          </HvGrid>
          <HvGrid className={classes.dialogInputs}>
            <Controller
              control={control}
              name="outputDataModel"
              render={({ field: { onChange, name } }) => (
                <FileUploaderView
                  fileType={name}
                  onFilesAdded={(file) =>
                    handleFileUpload(file, "output", onChange)
                  }
                  isFileError={uploadErrors.output}
                  isDirty={isDirty.output}
                  setIsDirty={(value) =>
                    setIsDirty((prev) => ({ ...prev, output: value }))
                  }
                  fileExtensions={t("StudyManagement.JSONFileType")}
                  fileNumberLimit={1}
                  maxFileSizeInMB={4}
                  dropzone={t("StudyManagement.OutputDataModelDropzone")}
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                />
              )}
            />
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
          <HvButton
            id="apply"
            variant="primary"
            type="submit"
            onClick={handleSubmit}
          >
            {t("Submit")}
          </HvButton>
        </HvDialogActions>
      </form>
    </HvDialog>
  );
};

CreateNewTaskView.propTypes = {
  onClose: PropTypes.func,
  study: PropTypes.shape({
    id: PropTypes.number,
    shortName: PropTypes.string,
  }),
};

export default CreateNewTaskView;
