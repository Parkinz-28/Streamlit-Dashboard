import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { useMsal } from "@azure/msal-react";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";

import { INVALID, VALID, APPROVED, PRELIMINARY } from "@core/constants";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedDropdownVersion, setIsPublished, setPublishDialog } from "@pages/workflowManagement/workspaceManagementSlice";
import { updateIsPublished, setSelectedNodeDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useSearchParams } from "react-router-dom";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { studyPublishRequest } from "@core/services/executionService/studyPublishRequest";

const usePublishDialog = (props) => {
    const { instance } = useMsal();
    const { t } = useTranslation();
    const { displayDefaultConfirmation } = useConfirmationService();
    const [searchParams, setSearchParams] = useSearchParams();
    const [isDirty, setIsDirty] = useState(false);
    const [publishApproveToggle, setPublishApproveToggle] = useState(false);
    const [releaseNote,setReleaseNote] = useState("");
    const isPublished = useSelector((store) => store.workspaceStore.isPublished);
    const workSpaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const releasedNotes = useSelector((store) => store.workSpaceSaveInfo.releaseNotes);
    const outputStatus = useSelector((store) => store.workSpaceSaveInfo.outputStatus);
    const workSpaceSliceInfo = useSelector((store) => store.workSpaceSaveInfo);
    const isEyeCanvasPublished = useSelector((store) => store.workspaceStore.isEyeCanvasPublished);
    const dispatch = useDispatch();
    const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
    /**
     * Form Validation schema
    */
    let schemaDetails = {
        releaseNotes: yup.string().required(t("ControlPanel.PublishPreliminaryError")).max(1000, t('ControlPanel.releaseNotesError')).min(1, t("ControlPanel.releaseNotesError")).trim(),
    };

    const schema = yup.object().shape(schemaDetails);
    const {
        handleSubmit,
        formState: { errors },
        control,
        setValue,
    } = useForm({
        resolver: yupResolver(schema),
    });

    const onPublishCloseClick = () => {
        if (isDirty === true) {
            displayDefaultConfirmation({ message: "Global.OnCancelConfimationMessage", onSubmitCallBackFn:() => { onConfirmationClick();} })
        }
        else {
            props.closeDialog();
        }
    }
    const onConfirmationClick = () => {
        setIsDirty(false);
        props.closeDialog();
    }
   
    const handleSwitch = () => {
        setPublishApproveToggle(prevState => !prevState);
    }

    const getReleaseNotes = (e) => {
        setValue("releaseNotes", e.target.value, { shouldValidate: true });
        setReleaseNote(e.target.value);
        if (e.target.value !== "" && !isPublished) {
            setIsDirty(true);
        }
    }

    /**
    * Function to display error message
    */
    const parseStatus = (name) => {
        return errors?.[name] ? INVALID : VALID;
    };

    /**
    * Function to display error message
    */
    const parseStatusMessage = (name) => {
        // Return the error message if it exists, or an empty string if there is no error.
        return errors?.[name]?.message || "";
    };

    const publishApiResponse = (res) => {
        const data = res?.data;
        setReleaseNote("");
        setTimeout(() => {
          props?.setLoader(false);
          dispatch(setIsPublished(!workSpaceSliceInfo?.isPublished));
          dispatch(updateIsPublished(data?.is_published));
        }, 1000);
        displaySuccessSnackBar(t("SnackBar.dataPublished"))
        dispatch(setSelectedDropdownVersion(data?.version_num));
    }

    const publishApiCall = () => {
        getToken(instance, utilityServiceApiRequest).then((data) => {
            const token = data?.accessToken;
            const payload = {
                outputstatus: !publishApproveToggle ? PRELIMINARY : APPROVED,
                releasenotes: releaseNote,
                workspaceId: workSpaceId,
                userid: instance.getActiveAccount()?.idTokenClaims?.oid
            }
           studyPublishRequest(token, payload)
          .then((res) => {
            publishApiResponse(res)
           })
          .catch((error) => {
            setReleaseNote("");
            displayErrorSnackBar(t("SnackBar.FailedToPublish"));
            dispatch(setPublishDialog(false));
            props?.setLoader(false);
          });
        });
      };

    const onPublishButtonClick = () => {
        props.setLoader(true);
        dispatch(setPublishDialog(false));
        publishApiCall();
        setSearchParams({});
        dispatch(setSelectedNodeDetails({}));
    };
    /**
     * To Submit form data
    */
    const onSubmit = (e) => {
        const error = Object.keys(errors).length;
        if (error > 1) {
            return;
        }
        else {
            if (releaseNote.length > 0) {
                onPublishButtonClick();
            }
        }
    }

    return {
        onPublishCloseClick, handleSwitch, getReleaseNotes, control, onSubmit, parseStatusMessage, parseStatus, handleSubmit, publishApproveToggle, isPublished, releasedNotes,outputStatus,
        isEyeCanvasPublished
    };
}

export default usePublishDialog;