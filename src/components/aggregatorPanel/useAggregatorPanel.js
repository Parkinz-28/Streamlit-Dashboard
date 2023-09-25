import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from "react-redux";
import { useLazyQuery, useMutation } from "@apollo/client";

import {
  PRELIMINARY,
  APPROVED,
  DRAFT_PUBLISH,
} from "core/constants";
import {
  GET_AGGREGATOR_DATA,
  CHECK_DEVIATION,
} from "core/services/dataService/workSpace/queries";
import { PUBLISH_AGGREGATOR } from "core/services/dataService/workSpace/mutations";
import { formatInputMetaData } from "pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { cleanInput } from "core/utilities/clearInput";
import {
  saveDraftFunction,
  setSaveDraftAggregator,
  setIsPublished,
  setSelectedDropdownVersion
} from "pages/workflowManagement/useWorkspaceManagementSlice";
import { integratorStatus } from "core/enums";
import useSnackBarService from "core/utilities/useSnackBarService";
import { updateTaskDetails } from "pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";

const useAggregatorPanel = (props) => {
  const { displaySuccessSnackBar } = useSnackBarService();
  const [openPublishDialog, setPublishDialog] = useState(false);
  const [validateErrors, setValidateErrors] = useState(false);
  const [checkError, setCheckError] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorCounter, setErrorCounter] = useState(0);
  const [getAggregatorData, { loading: loadingInOut }] = useLazyQuery(
    GET_AGGREGATOR_DATA,
    { fetchPolicy: "no-cache" }
  );
  const [checkDataDeviation] = useLazyQuery(CHECK_DEVIATION, {
    fetchPolicy: "no-cache",
  });
  const initialData = { input: {}, output: {} };
  const [modelData, setModelData] = useState(initialData);
  const [inputData, setInputData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isVectorValidationRequired, setIsVectorValidationRequired] =
    useState(false);
  const [inputMetaData, setInputMetaData] = useState({});
  const [hidePopper, setHidePopper] = useState(true);
  const workSpaceSliceInfo = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo
  );
  const selectedTaskNodeDetails = useSelector((state) => state.workspaceStore.canvas.selectedNode);
  const [saveDraft] = useMutation(PUBLISH_AGGREGATOR, {
    fetchPolicy: "no-cache",
  });
  const [outputToggle, setOutputToggle] = useState(false);
  const [releaseNotes, setReleaseNotes] = useState("");
  const [isDirty, setIsDirty] = useState();
  const dispatch = useDispatch();
  const [status, setStatus] = useState();
  const [releaseNotesApi, setReleaseNotesApi] = useState();
  const { t } = useTranslation();
  const [isMDSstatus, setIsMDSstatus] = useState(false);
  const [deviationFlag, setDeviationFlag] = useState(false);
  const [openDeviationview, setOpenDeviationview] = useState(false);
  const [loader, setLoader] = useState(false);

  const getParameterData = () => {
    getAggregatorData(
      {
        variables: {
          workspace_id: props.workspaceId,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    ).then((res) => {
      if (
        res?.data?.get_task_instance_data?.length !== 0 &&
        res?.data?.get_task_instance_data?.length !== undefined
      ) {
        let isVector = res?.data?.get_task_instance_data[0].is_vector_validation;
        dispatch(updateTaskDetails(JSON.parse(JSON.stringify(res.data.get_task_instance_data[0]))));
        setModelData(res.data.get_task_instance_data[0].in_jsonb);
        setShowError(false);
        setIsVectorValidationRequired(isVector);
        setInputMetaData(
          res?.data?.get_task_instance_data[0]?.publish_output_metadata || {}
        );
        setReleaseNotesApi(res?.data?.get_task_instance_data[0]?.release_notes);
        setStatus(res?.data?.get_task_instance_data[0]?.output_status);
        setIsMDSstatus(
          res?.data?.get_task_instance_data[0]?.is_current_published
        );
      }
    });
  };

  useEffect(() => {
    getParameterData();
    checkDeviation();
  }, []);

  const checkDeviation = () => {
    checkDataDeviation(
      {
        variables: {
          workspace_id: props.workspaceId,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    ).then((res) => {
      setDeviationFlag(
        res.data?.fn_check_study_stage_outdated[0]?.is_study_outdated
      );
    });
  };

  const updateBtnClick = () => {
    if (
      workSpaceSliceInfo.studyStatus === integratorStatus.Outdated ||
      deviationFlag
    ) {
      if (!props.saveButton || workSpaceSliceInfo?.saveDraftAggregator) {
        dispatch(setSaveDraftAggregator(false));
        props.handleSaveClick();
      }
      setOpenDeviationview(true);
    }
  };

  const handlePublishClick = () => {
    if (errorCounter === 0) {
      setReleaseNotes("");
      setPublishDialog(true);
    }
  };

  const closePublish = () => {
    setReleaseNotes("");
    setPublishDialog(false);
  };

  const ValidateVectorErrors = () => {
    setValidateErrors(true);
    setTimeout(() => {
      setValidateErrors(false);
    }, 1000);
    return false;
  };

  //Simulating onClick on the save draft button if user press control+s
  const simulateDraftButtonClickEvent = () => {
    const draftButton = document.querySelector("#save-Button");
    const clickEvent = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });

    draftButton.dispatchEvent(clickEvent);
  };

  useEffect(() => {
    if (
      !props.saveButton &&
      isDirty &&
      !workSpaceSliceInfo?.saveDraftAggregator &&
      !loader
    ) {
      aggregatorPanelSaveDraft();
    }
    if (workSpaceSliceInfo?.saveDraftFunction === null) {
      dispatch(saveDraftFunction(simulateDraftButtonClickEvent));
    }
  }, [props.saveButton, workSpaceSliceInfo?.saveDraftAggregator, isDirty]);

  const checkIsValid = () => {
    setCheckError(true);
    setTimeout(() => {
      setCheckError(false);
    }, 1000);
    return false;
  };

  const aggregatorPanelSaveDraft = () => {
    let metaData = formatInputMetaData(inputMetaData);
    var cleanedInputData = cleanInput(
      JSON.parse(JSON.stringify(modelData.input))
    );
    saveDraft(
      {
        variables: {
          outputstatus: DRAFT_PUBLISH,
          studyoutputdata: cleanedInputData,
          releasenotes: "",
          workspace_id: props.workspaceId,
          studyoutputmetadata: metaData,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    ).then((res) => {
      dispatch(setSaveDraftAggregator(false));
      setIsDirty(false);
      displaySuccessSnackBar(t("publishDraft"));
    });
  };

  const closeAggregatorPanel = () => {
    props.closAggregatorPanel();
    setTimeout(() => {
      props.unSelectNode();
    }, 10);
  };

  const publishApiCall = () => {
    let inputMetaData = formatInputMetaData(selectedTaskNodeDetails?.InputMetadata);
    let cleanedInputData = cleanInput(JSON.parse(JSON.stringify(selectedTaskNodeDetails?.Input?.Input_jsonb)), true);
    saveDraft(
      {
        variables: {
          outputstatus: !outputToggle ? PRELIMINARY : APPROVED,
          studyoutputdata: cleanedInputData,
          releasenotes: releaseNotes,
          workspace_id: props.workspaceId,
          studyoutputmetadata: inputMetaData,
        },
      },
      {
        fetchPolicy: "network-only",
      }
    )
      .then((res) => {
        setReleaseNotes("");
        displaySuccessSnackBar(t("dataPublished"))
        setTimeout(() => {
          setLoader(false);
        }, 500);
        dispatch(setSelectedDropdownVersion(res?.data?.fn_publish_study[0].version_num));
        setTimeout(() => {
          props.closAggregatorPanel(true);
          props.unSelectNode();
          dispatch(setIsPublished(!workSpaceSliceInfo?.isPublished));
        }, 500);
      })
      .catch((error) => {
        setReleaseNotes("");
        setPublishDialog(false);
      });
  };

  const publishCall = () =>{
    if (
      deviationFlag ||
      workSpaceSliceInfo.studyStatus === integratorStatus.Outdated
    ) {
      setOpenDeviationview(true);
    } else {
      setLoader(true);
      publishApiCall();
      setPublishDialog(false);
    }
  }

  const onPublishButtonClick = () => {
    if (!props.saveButton || workSpaceSliceInfo?.saveDraftAggregator) {
      dispatch(setSaveDraftAggregator(false));
      props.handleSaveClick(publishCall);
    }
    if(props.saveButton){
      publishCall()
    }
  };

  return {
    checkError,
    showError,
    setShowError,
    inputData,
    setInputData,
    isLoading,
    inputMetaData,
    setInputMetaData,
    outputToggle,
    setOutputToggle,
    handlePublishClick,
    setPublishDialog,
    openPublishDialog,
    modelData,
    onPublishButtonClick,
    setReleaseNotes,
    releaseNotes,
    setIsDirty,
    isDirty,
    isMDSstatus,
    openDeviationview,
    loadingInOut,
    setErrorCounter,
    errorCounter,
    isVectorValidationRequired,
    hidePopper,
    setHidePopper,
    workSpaceSliceInfo,
    closePublish,
    status,
    releaseNotesApi,
    setOpenDeviationview,
    loader,
    updateBtnClick,
    deviationFlag,
    setModelData
  };
};

export default useAggregatorPanel;
