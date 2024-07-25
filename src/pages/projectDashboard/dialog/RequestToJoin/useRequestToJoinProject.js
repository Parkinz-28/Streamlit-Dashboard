import { useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from "react-hook-form";
import { useMutation } from "@apollo/client";
import { yupResolver } from "@hookform/resolvers/yup";
import useMediaQuery from '@material-ui/core/useMediaQuery';
import { INVALID, VALID } from "@core/constants";
import useSnackBarService from '@core/utilities/useSnackBarService';
import useConfirmationService from "@core/utilities/useConfirmationService";
import { REQUEST_TO_JOIN_PROJECT } from "@core/services/dataService/projects/mutations";
import { closeRequestTojoinDialog } from "@pages/projectDashboard/dialog/RequestToJoin/store/requestToJoinSlice";
import * as yup from "yup";
import useStyles from "../styles";

const formFieldNames = {
    ROLE_DESCRIPTION: "roleDescription",
    PROJECT_ROLE: "projectRole",
    NOTE_FOR_OWNER: "noteForOwner"
};

const initialDetails = {
    [formFieldNames.PROJECT_ROLE]: null,
    [formFieldNames.ROLE_DESCRIPTION]: null,
    [formFieldNames.NOTE_FOR_OWNER]: null
};

const useRequestToJoinProject = () => {
    const classes = useStyles();
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const mediaQuery = useMediaQuery('(min-width:800px)'); 
    const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
    const { displayDefaultConfirmation } = useConfirmationService();
    
    //This schema's to check the validity of each fields
    let schemaDetails = {
        [formFieldNames.PROJECT_ROLE]: yup.string().required(t("SelectProjectRole")),
        [formFieldNames.ROLE_DESCRIPTION]: yup.string().max(50, t("RoleDescriptionErrorMsg")),
        [formFieldNames.NOTE_FOR_OWNER]: yup.string().max(500, t("NoteDescriptionErrorMsg"))
    };
    const schema = yup.object().shape(schemaDetails);
    const { handleSubmit, formState: { errors }, reset, control, setValue } = useForm({ resolver: yupResolver(schema) });

    const roles = {
        viewerRole: t("Viewer"),
        editorRole: t("Editor"),
        ownerRole: t("Owner")
    };

    //css for desktop mode view.
    const viewFrameDesktop = {
        container: classes.joinProjectContainerForDesktop,
        input: classes.joinProjectInputDesktop
    };

    //css for mobile mode view.
    const viewFrameMobile = {
        container: classes.joinProjectContainerForMobile,
        input: classes.joinProjectInputMobile
    };

    const [requestToJoin] = useMutation(REQUEST_TO_JOIN_PROJECT);
    const isViewerRole = useSelector((appSlice) => appSlice.appPrivileges.isViewerRole);
    const { isOpenRequestToJoinDialog, projectId } = useSelector((state) => {
        const details =  state.requestToJoinStore;
        return {
            isOpenRequestToJoinDialog: details.isOpenRequestToJoinDialog,
            projectId: details.projectId
        };
    });
    
    //maintain all local states
    const [joinProjectDetails, setJoinProjectDetails] = useState(initialDetails);
    const [memberAccessRoles, setMemberAccessRoles] = useState([
        { label: roles.ownerRole,  value: roles.ownerRole, selected: false },
        { label: roles.editorRole, value: roles.editorRole, selected: false },
        { label: roles.viewerRole, value: roles.viewerRole, selected: isViewerRole ? true : false }
    ]);
    const [isDirty, setIsDirty] = useState(false);

    const contanerView = mediaQuery ? viewFrameDesktop : viewFrameMobile;
    const containerCss = contanerView;

    useEffect(() => {
        if(isViewerRole) {
            setValue(formFieldNames.PROJECT_ROLE, roles.viewerRole, { shouldValidate: true });
            setJoinProjectDetails((prevState) => ({...prevState, [formFieldNames.PROJECT_ROLE]: roles.viewerRole}));
        };
    }, []);

    const parseStatus = (name) => {
        return errors?.[name] ? INVALID : VALID;
    };

    const parseStatusMessage = (name) => {
        if (errors?.[name]?.message) {
          return String(errors?.[name]?.message);
        };
        return "";
    };

    const closeDialog = () => {
        if(isDirty){
            setIsDirty(false);
        };
        dispatch(closeRequestTojoinDialog());
        reset();
    };
    
    //handler declare to close the dialog with dirty check.
    const closeJoinProjectDialogHandler = () => {
        if(isDirty){
            displayDefaultConfirmation({ onSubmitCallBackFn:() => { closeDialog()} })
        }else{
            closeDialog();
        };
    };

    //handler declare to set the role description.
    const roleDescriptionChangeHandler = (event) => {
        const description = event.target.value;
        setValue(formFieldNames.ROLE_DESCRIPTION, description, { shouldValidate: true });
        setJoinProjectDetails((prevState) => ({...prevState, [formFieldNames.ROLE_DESCRIPTION]: description }));
        setIsDirty(true);
    };

    //handler declare to set the role.
    const projectRoleChangeHandler = (selectedNode) => {
        const role = selectedNode?.label;
        setValue(formFieldNames.PROJECT_ROLE, role, { shouldValidate: true });
        setJoinProjectDetails((prevState) => ({...prevState, [formFieldNames.PROJECT_ROLE]: role }));
        setMemberAccessRoles(memberAccessRoles.map(memberRole => ({...memberRole, selected: memberRole.label === selectedNode.label})));
        setIsDirty(true);
    };

    //handler declare to set the note description.
    const noteDescriptionChangeHandler = (event) => {
        const description = event.target.value;
        setValue(formFieldNames.NOTE_FOR_OWNER, description, { shouldValidate: true });
        setJoinProjectDetails((prevState) => ({...prevState, [formFieldNames.NOTE_FOR_OWNER]: description }));
        setIsDirty(true);
    };

    //call the api to make a request to join a project
    const userAddtoProjectRequest = () => {
        requestToJoin({
            variables: {
                "projectid": projectId,
                "membership_request_details": {    
                  "project_role": joinProjectDetails?.[formFieldNames.PROJECT_ROLE],     
                  "role_description": joinProjectDetails?.[formFieldNames.ROLE_DESCRIPTION],
                  "note": joinProjectDetails?.[formFieldNames.NOTE_FOR_OWNER]     
                }         
            }
        }).then(() => {
            closeDialog();
            displaySuccessSnackBar(t('RequestSent'));
        }).catch(() => {
            displayErrorSnackBar(t('RequestFailed'));
        });
    };

    //handler declare to submit the form.
    const onSubmitHandler = () => {
        userAddtoProjectRequest();
    };

    return {
        t, 
        classes,
        control,
        containerCss,
        isViewerRole,
        formFieldNames,
        joinProjectDetails,
        memberAccessRoles,
        isOpenRequestToJoinDialog,
        handleSubmit,
        parseStatus,
        parseStatusMessage,
        onSubmitHandler,
        projectRoleChangeHandler,
        roleDescriptionChangeHandler,
        noteDescriptionChangeHandler,
        closeJoinProjectDialogHandler
    };
};

export default useRequestToJoinProject;
