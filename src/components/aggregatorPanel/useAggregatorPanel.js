import { useMsal } from "@azure/msal-react";
import { useEffect, useState } from "react";
import getProfilePhoto from "../../core/services/profileService/profileService.js"
import { getToken } from "../../core/services/authService/authService";
import { loginRequest } from "../../core/services/authService/authConfig.js";
import { addBindingToMetaData, getAliasesData, resolveAlias } from "../../pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { EMPTY_VAL } from "../../core/constants";
import { convertVectorArrayToString, hasAnEntry } from "../../core/utilities/misc";
import { hasCommaOrSemiColon, getValidationRuleErrors, isDimensionErrorExist } from "../../core/utilities/dataModelUtilities";
import { useLazyQuery, useMutation } from "@apollo/client";
import { GET_AGGREGATOR_DATA } from "../../core/services/dataService/workSpace/queries";
import { PUBLISH_AGGREGATOR } from "../../core/services/dataService/workSpace/mutations";
import { useSelector, useDispatch } from "react-redux";
import { formatInputMetaData } from "../../pages/workflowManagement/components/vectorGenerator/vectorGeneratorUtil";
import { cleanInput } from "../../core/utilities/clearInput";
import { saveDraftFunction, setSaveDraftAggregator } from "../../pages/workflowManagement/useWorkspaceManagementSlice";
import { INTAGGNODE } from "../../core/constants";
import { publishType } from "../../core/enums";

const useAggregatorPanel = (props) => {
    const [loading, setLoading] = useState(true);
    const [openPublishDialog, setPublishDialog] = useState(false);
    const [pageErrorNodes, setPageErrorNodes] = useState([]);
    const [validateErrors, setValidateErrors] = useState(false);
    const [checkError, setCheckError] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorCounter, setErrorCounter] = useState(0);
    const [getAggregatorData, { loading: loadingInOut }] = useLazyQuery(GET_AGGREGATOR_DATA, { fetchPolicy: 'no-cache' });
    const initialData = { "input": {}, "output": {} };
    const [modelData, setModelData] = useState(initialData);
    const [inputData, setInputData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [isVectorValidationRequired, setIsVectorValidationRequired] = useState(false);
    const [inputMetaData, setInputMetaData] = useState({});
    const [hidePopper, setHidePopper] = useState(true);
    const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
    const [saveDraft] = useMutation(PUBLISH_AGGREGATOR, { fetchPolicy: 'no-cache' });
    const [outputToggle, setOutputToggle] = useState(false);
    const [releaseNotes, setReleaseNotes] = useState("");
    const [isDirty, setIsDirty] = useState();
    const dispatch = useDispatch();
    const [status, setStatus] = useState();
    const [releaseNotesApi, setReleaseNotesApi] = useState();

    const getParameterData = () => {
        getAggregatorData({
            variables: {
                "workspace_id": props.workspaceId,
            }
        }, {
            fetchPolicy: 'network-only'
        }).then((res) => {
            if (res?.data?.get_task_instance_data?.length !== 0 && res?.data?.get_task_instance_data?.length !== undefined) {
                let isVector = res?.data?.get_task_instance_data[0].is_vector_validation;
                setModelData({ "input": res.data.get_task_instance_data[0].publish_output_jsonb });
                setShowError(false);
                setIsVectorValidationRequired(isVector);
                setInputMetaData(res?.data?.get_task_instance_data[0]?.publish_output_metadata || {});
                setReleaseNotesApi(res?.data?.get_task_instance_data[0]?.release_notes);
                setStatus(res?.data?.get_task_instance_data[0]?.output_status);
            }
        }).catch((err) => {
        });
    }

    useEffect(() => {
        getParameterData()
    }, [])

    const handlePublishClick = () => {
        setPublishDialog(true);
    }

    const closePublish = () => {
        setPublishDialog(false);
    }

    const ValidateVectorErrors = () => {
        setValidateErrors(true);
        setTimeout(() => { setValidateErrors(false) }, 1000);
        return false;
    }

    //Simulating onClick on the save draft button if user press control+s 
  const simulateDraftButtonClickEvent =() => {
    const draftButton = document.querySelector('#save-Button');
    const clickEvent = new MouseEvent('click', {
      view: window,
      bubbles: true,
      cancelable: true,
    });
  
    draftButton.dispatchEvent(clickEvent);
  };

    useEffect(() => {
        if (!props.saveButton && isDirty && !workSpaceSliceInfo?.saveDraftAggregator) {
            aggregatorPanelSaveDraft();
        }
        if (workSpaceSliceInfo?.saveDraftFunction === null) {
          dispatch(saveDraftFunction(simulateDraftButtonClickEvent));
        }
      }, [props.saveButton, workSpaceSliceInfo?.saveDraftAggregator]);

    const checkIsValid = () => {
        setCheckError(true);
        setTimeout(() => { setCheckError(false) }, 1000);
        return false;
    }

    const onScroll = (e) => {
        if (e.target.scrollTop) {
            setHidePopper(false);
        } else {
            setHidePopper(true);
        }
    }

    const aggregatorPanelSaveDraft = () => {
        let metaData =  formatInputMetaData(inputMetaData);
        var cleanedInputData = cleanInput(JSON.parse(JSON.stringify(modelData.input)));
        const getAggre = props.nodes.filter(v => v.type === INTAGGNODE);
        saveDraft({
            variables: {
                outputstatus: "Draft",
                studyoutputdata: cleanedInputData,
                releasenotes:"",
                workspace_id: props.workspaceId,
                studyoutputmetadata: metaData
              }
          }, {
            fetchPolicy: 'network-only'
          }).then(res => {
            dispatch(setSaveDraftAggregator(false));
            setIsDirty(false);
          })
    }

    const onPublishButtonClick = () => {
        let metaData =  formatInputMetaData(inputMetaData);
        var cleanedInputData = cleanInput(JSON.parse(JSON.stringify(modelData.input)));
        saveDraft({
            variables: {
                outputstatus: !outputToggle ? "Preliminary" : "Approved",
                studyoutputdata: cleanedInputData,
                releasenotes: releaseNotes,
                workspace_id: props.workspaceId,
                studyoutputmetadata: metaData
              }
          }, {
            fetchPolicy: 'network-only'
          }).then(res => {
            getParameterData();
            setPublishDialog(false);
          })
          .catch(error => {
            setPublishDialog(false);
          })
    }

    return {
        checkError, showError, setShowError, inputData, setInputData, isLoading, inputMetaData, setInputMetaData, outputToggle, setOutputToggle,
        handlePublishClick, setPublishDialog, openPublishDialog, modelData, onScroll, onPublishButtonClick, setReleaseNotes, releaseNotes, setIsDirty, isDirty,
        loadingInOut, setErrorCounter, errorCounter, isVectorValidationRequired, hidePopper, setHidePopper, workSpaceSliceInfo, closePublish, status, releaseNotesApi
    }
};


export default useAggregatorPanel;