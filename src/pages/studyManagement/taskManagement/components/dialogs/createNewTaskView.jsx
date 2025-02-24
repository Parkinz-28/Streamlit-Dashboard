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
  theme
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
import { INVALID, VALID,  } from "@core/constants";
import { DEFAULT_EXECUTABLE_TYPE } from "@pages/studyManagement/components/constants";
import { useTranslation } from "react-i18next";
import FileUploaderView from "@components/fileUploader/FileuploaderView";
import { getExecutablesList } from "@core/services/executionService/executablesList";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { useMsal } from "@azure/msal-react";
import { CREATE_NEW_TASK } from "@core/services/dataService/studyManagement/tasks/mutations";
import {
  NoSpecialCharacterAndNumberStartRegex,
  VersionInputRegex
} from "@core/utilities/regex";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { getTaskFormData } from "../../utils";
import PropTypes from "prop-types";
import { css } from "@emotion/css";

const styles = {
  taskDialogPopUp: css({
    "& .HvDialog-paper": {
      width: "800px",
      maxHeight: "800px",
      borderRadius: 4,
    },
    "& .HvDialog-closeButton": {
      display: "none",
    },
  }),
    dialogTitle: css({
      "& .HvDialogTitle-textWithIcon": {
        marginLeft: 4,
      },
    }),
    dropDownList: css({
      "& .HvDropdownList-listContainer": {
        padding: 10,
      },
      "& .HvListItem-gutters": {
        padding: 0,
      },
    }),
    taskContentScrollStyle: css({
      "@media (min-height: 600px)": {
        maxHeight: "calc(370px - ((533px - 100vh) / 2))",
      },
      "@media (min-height: 1000px)": {
        maxHeight: "calc(370px - ((533px - 90vh) / 2))",
      },
      "@media (min-height: 1200px)": {
        maxHeight: "calc(370px - ((600px - 80vh) / 2))",
      },
      "@media (min-height: 1400px)": {
        maxHeight: "calc(370px - ((600px - 90vh) / 2))",
      },
      "@media (max-height: 599px)": {
        maxHeight: "calc(380px - ((650px - 100vh) / 2))",
      },
      "@media (max-height: 502px)": {
        maxHeight: "calc(380px - ((750px - 100vh) / 2))",
      },
      "@media (max-height: 399px)": {
        maxHeight: "calc(330px - ((850px - 100vh) / 2))",
      },
      overflowY: "auto",
      overflowX: "hidden",
      padding: 16,
    }),
    dialogInputs: css({ 
      marginTop: "0px" 
    }),
    actionButtons: css({
      color: theme.colors.atmo1,
    }),
};

const CreateNewTaskView = ({ onClose, study }) => {
  const { instance } = useMsal();
  const { t } = useTranslation();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const [isDirty, setIsDirty] = useState({ input: false, output: false, formInputs: false });
  const [executableList, setExecutableList] = useState([]);
  const [selectedGroupStudyID, setSelectedGroupStudyID] = useState(null);
  const { displayCannotSaveConfirmation } = useConfirmationService();
  const appStyles = defaultAppStyles;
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
    onError: (error) => {
      if (error.message === t("StudyManagement.TaskNameConstraintViolation")) {
        displayErrorSnackBar(t("SnackBar.TaskUniquenessViolation"));
      } else {
        displayErrorSnackBar(t("SnackBar.NewTaskFailure"));
      }
    },
    onCompleted: () => {
      displaySuccessSnackBar(t("SnackBar.NewTaskSuccess"));
      handleCancelDialog();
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
      .max(50, t("StudyManagement.TaskNameLimitErrMessage"))
      .trim(),
    description: yup
      .string()
      .max(250, t("StudyManagement.TaskDescriptionLimitErrMessage"))
      .trim(),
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
    configuration: yup
      .string()
      .nonNullable()
      .required(t("StudyManagement.ConfigurationReqMessage")),
    environment: yup
      .string()
      .nonNullable()
      .required(t("StudyManagement.EnvironmentReqMessage")),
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
    const normalizedTaskName = data.taskName.replace(/\s+/g, ' ');
    
    setIsDirty(prevState => ({ ...prevState, formInputs: false }));
    const newTaskData = {
      in_executable_type: DEFAULT_EXECUTABLE_TYPE,
      in_computing_executable_filepath: data.executable,
      in_input_data_model_name: dataModelFileName.input,
      in_output_data_model_name: dataModelFileName.output,
      in_revision: data.revision,
      in_study_short_name: selectedGroupStudyID !== null ? study.shortName : "",
      in_study_resource_group_name: data.groupName,
      in_task_description: data.description,
      in_task_name: normalizedTaskName,
      in_task_version: data.version,
      in_task_configuration:
        data.configuration === "All" ? "" : data.configuration,
      in_task_enviromment: data.environment === "All" ? "" : data.environment,
      input_data_model_jsonb: data.inputDataModel,
      output_data_model_jsonb: data.outputDataModel,
    };

    createNewTask({
      variables: newTaskData,
    });
  };

  const handleCancelDialog = () => {
    if (isDirty.input || isDirty.output || isDirty.formInputs) {
      displayCannotSaveConfirmation({
        titleId: "Global.DiscardChanges",
        onSubmitCallBackFn: () => {
          reset();
          onClose();
        },
      });
    } else {
      reset();
      onClose();
    }
  };

  const handleFileUpload = (file, type, onChange) => {
    const reader = new FileReader();
    setIsDirty(prevState => ({ ...prevState, formInputs: true }))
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
      className={styles.taskDialogPopUp}
    >
      <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
        <HvDialogTitle
          id="config-title"
          className={styles.dialogTitle}
          customIcon={<Add />}
        >
          {t("StudyManagement.NewComputingTask")}
        </HvDialogTitle>
        <HvDialogContent
          id="newTaskDetailsDialog"
          className={styles.taskContentScrollStyle}
        >
          <HvGrid spacing={0} container>
            <HvGrid item md={12}>
            <Controller
              control={control}
              name="groupName"
              render={({ field: { name } }) => (
                <HvDropdown
                  id={name}
                  label={t("StudyManagement.GroupRequiredLabel")}
                  classes={{ rootList: styles.dropDownList }}
                  values={groupsList}
                  showSearch
                  status={parseStatus(name)}
                  statusMessage={parseStatusMessage(name)}
                  onChange={(selection) => {
                    const value = selection?.label;
                    setSelectedGroupStudyID(selection?.studyId)
                    setValue(name, value, { shouldValidate: true });
                    setIsDirty(prevState => ({ ...prevState, formInputs: true }));
                  }}
                />
              )}
            />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={styles.dialogInputs}>
            <HvGrid item md={10}>
              <Controller
                control={control}
                name="taskName"
                render={({ field: { name } }) => (
                  <HvInput
                    id={name}
                    label={t("StudyManagement.TaskNameRequiredLabel")}
                    name={name}
                    type="text"
                    placeholder={t("Placeholders.TaskName")}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    disableClear
                    onChange={(e) => {
                      setValue(name, e.target.value, { shouldValidate: true });
                      setIsDirty(prevState => ({ ...prevState, formInputs: true }));
                    }}
                    onBlur={(_, value) => {
                      setValue(name, value);
                    }}
                    className={appStyles.inputDefaultStyle}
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
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    className={appStyles.inputDefaultStyle}
                    value={"1.0.0"}
                    disabled
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={styles.dialogInputs}>
            <HvGrid item md={12}>
              <Controller
                control={control}
                name="description"
                render={({ field: { name } }) => (
                  <HvInput
                    id={name}
                    label={t("Global.DescriptionAreaLabel")}
                    placeholder={t(
                      "Placeholders.TaskDescription"
                    )}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    disableClear
                    className={appStyles.inputDefaultStyle}
                    onChange={(e) => {
                      setValue(name, e.target.value, { shouldValidate: true });
                      setIsDirty(prevState => ({ ...prevState, formInputs: true }));
                    }}
                    onBlur={(_, value) => {
                      setValue(name, value);
                    }}
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={styles.dialogInputs}>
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
                    classes={{ rootList: styles.dropDownList }}
                    values={configurationsList}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    onChange={(selection) => {
                      const value = selection?.label;
                      setValue(name, value, { shouldValidate: true });
                      setIsDirty(prevState => ({ ...prevState, formInputs: true }));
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
                    classes={{ rootList: styles.dropDownList }}
                    values={environmentsList}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    onChange={(selection) => {
                      const value = selection?.label;
                      setValue(name, value, { shouldValidate: true });
                      setIsDirty(prevState => ({ ...prevState, formInputs: true }));
                    }}
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid container spacing={1} className={styles.dialogInputs}>
            <HvGrid item md={8}>
              <Controller
                control={control}
                name="executable"
                render={({ field: { name } }) => (
                  <HvDropdown
                    id={name}
                    label={t("StudyManagement.ExecutableRequiredLabel")}
                    name={name}
                    classes={{ rootList: styles.dropDownList }}
                    values={executableList}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    showSearch
                    onChange={(selection) => {
                      const value = selection?.label;
                      setValue(name, value, { shouldValidate: true });
                      setIsDirty(prevState => ({ ...prevState, formInputs: true }));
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
                    placeholder={t("Placeholders.TaskVersion")}
                    status={parseStatus(name)}
                    statusMessage={parseStatusMessage(name)}
                    onChange={(e) => {
                      setValue(name, e.target.value, { shouldValidate: true });
                      setIsDirty(prevState => ({ ...prevState, formInputs: true }));
                    }}
                    disableClear
                    className={appStyles.inputDefaultStyle}
                  />
                )}
              />
            </HvGrid>
          </HvGrid>
          <HvGrid className={styles.dialogInputs}>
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
          <HvGrid className={styles.dialogInputs}>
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
        <HvDialogActions className={styles.actionButtons}>
          <HvButton
            id="cancel"
            variant="secondaryGhost"
            onClick={handleCancelDialog}
          >
            {t("Buttons.CancelBtnLabel")}
          </HvButton>
          <HvButton
            id="apply"
            variant="primary"
            type="submit"
            onClick={handleSubmit}
          >
            {t("Buttons.SubmitBtnLabel")}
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
