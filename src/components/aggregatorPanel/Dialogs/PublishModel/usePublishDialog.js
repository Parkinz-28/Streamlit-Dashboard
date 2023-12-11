import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useForm } from "react-hook-form";

import { INVALID, VALID, APPROVED, PRELIMINARY } from "@core/constants";
import { useDispatch, useSelector } from "react-redux";
import { PUBLISH_AGGREGATOR } from "@core/services/dataService/workSpace/mutations";
import { useMutation } from "@apollo/client";
import { setSelectedDropdownVersion, setIsPublished } from "@pages/workflowManagement/useWorkspaceManagementSlice";
import { updateIsPublished } from "@pages/workflowManagement/components/workspaceCanvas/store/workspaceSlice";
import useSnackBarService from "@core/utilities/useSnackBarService";

const usePublishDialog = (props) => {
    const { t } = useTranslation();
    const [isDirty, setIsDirty] = useState(false);
    const [openConfirmationDialog, setConfirmationDialog] = useState(false);
    const [publishApproveToggle, setPublishApproveToggle] = useState(false);
    const [releaseNote,setReleaseNotes] = useState("");
    const isPublished = useSelector((store) => store.workspaceStore.isPublished);
    const workSpaceId = useSelector((store) => store.workSpaceSaveInfo.workSpaceId);
    const releasedNotes = useSelector((store) => store.workSpaceSaveInfo.releaseNotes);
    const outputStatus = useSelector((store) => store.workSpaceSaveInfo.outputStatus);
    const workSpaceSliceInfo = useSelector((store) => store.workSpaceSaveInfo);
    const dispatch = useDispatch();
    const { displaySuccessSnackBar } = useSnackBarService();
    const [publishStudy] = useMutation(PUBLISH_AGGREGATOR, {
        fetchPolicy: "no-cache",
      });
    /**
     * Form Validation schema
    */
    let schemaDetails = {
        releaseNotes: yup.string().required(t("PublishPreliminaryError")).max(1000, t('releaseNotesError')).min(1, t("releaseNotesError")).trim(),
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
            setConfirmationDialog(true);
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
        setPublishApproveToggle(prevState => prevState = !publishApproveToggle);
    }

    const getReleaseNotes = (e) => {
        setValue("releaseNotes", e.target.value, { shouldValidate: true });
        setReleaseNotes(e.target.value);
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
    const publishApiCall = () => {
        publishStudy(
          {
            variables: {
              outputstatus: !publishApproveToggle ? PRELIMINARY : APPROVED,
              releasenotes: releaseNote,
              workspace_id: workSpaceId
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
              props?.setLoader(false);
            }, 500);
            dispatch(setSelectedDropdownVersion(res?.data?.fn_publish_study[0]?.version_num));
            setTimeout(() => {
                dispatch(setIsPublished(!workSpaceSliceInfo?.isPublished));
                dispatch(
                    updateIsPublished(
                        res?.data?.fn_publish_study[0]?.is_published
                    )
                );
            }, 500);
           })
          .catch((error) => {
            setReleaseNotes("");
            props?.setPublishDialog(false);
          });
      };

    const onPublishButtonClick = () => {
        if (!workSpaceSliceInfo.isWorkSpaceSavedOrNot) {
          props.handleSaveClick(publishApiCall);
        }
        else{
          props.setLoader(true);
          props?.setPublishDialog(false);
          publishApiCall();
        }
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
        onPublishCloseClick, handleSwitch, getReleaseNotes, control, onSubmit, parseStatusMessage, parseStatus, handleSubmit, openConfirmationDialog, setConfirmationDialog, onConfirmationClick, publishApproveToggle, isPublished, releasedNotes,outputStatus
    };
}

export default usePublishDialog;