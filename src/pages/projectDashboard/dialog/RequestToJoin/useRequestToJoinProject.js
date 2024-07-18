import { useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import useMediaQuery from '@material-ui/core/useMediaQuery';
import { INVALID, VALID } from "@core/constants";
import useStyles from "../styles";

const initialDetails = {
    role: null,
    roleDescription: null,
    noteDescription: null
};

const useRequestToJoinProject = (props) => {
    //destructure the props
    const { setToggleJoinProjectDialog } = props;

    const classes = useStyles();
    const { t } = useTranslation();
    const ourMediaQuery = useMediaQuery('(min-width:800px)'); 

    let schemaDetails = {
        projectRole: yup.string().required(t("SelectProjectRole")),
        roleDescription: yup.string().max(50, t("RoleDescriptionErrorMsg")),
        noteForOwner: yup.string().max(500, t("NoteDescriptionErrorMsg"))
    };
    const schema = yup.object().shape(schemaDetails);
    const { handleSubmit, formState: { errors }, control, setValue } = useForm({ resolver: yupResolver(schema) });
    
    const memberAccessRoles = [
        { label: t("VIEWER"), value: t("VIEWER") },
        { label: t("Editor"), value: t("Editor") },
        { label: t("Owner"),  value: t("Owner") }
    ];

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
    
    //maintain all local states
    const [containerCss, setContainerCss] = useState(viewFrameDesktop);
    const [joinProjectDetails, setJoinProjectDetails] = useState(initialDetails);

    useEffect(() => {
        const contanerView = ourMediaQuery ? viewFrameDesktop : viewFrameMobile;
        setContainerCss(contanerView);
    }, [ourMediaQuery]);

    const parseStatus = (name) => {
        return errors?.[name] ? INVALID : VALID;
    };

    const parseStatusMessage = (name) => {
        if (errors?.[name]?.message) {
          return String(errors?.[name]?.message);
        };
        return "";
    };

    const getAllAccessRoles = (role) => {
        return memberAccessRoles.map(item =>
            ({
                label: item.label,
                value: item.value,
                selected: item.value === role
            })
        );
    };
    
    //handler declare to close the dialog.
    const closeJoinProjectDialogHandler = () => {
        setToggleJoinProjectDialog(false);
    };

    //handler declare to set the role description.
    const roleDescriptionChangeHandler = (event) => {
        const description = event.target.value;
        setValue("roleDescription", description, { shouldValidate: true });
        setJoinProjectDetails((prevState) => ({...prevState, roleDescription: description }));
    };

    //handler declare to set the role.
    const projectRoleChangeHandler = (node) => {
        const role = node?.label;
        setValue("projectRole", role, { shouldValidate: true });
        setJoinProjectDetails((prevState) => ({...prevState, role: role }));
    };

    //handler declare to set the note description.
    const noteDescriptionChangeHandler = (event) => {
        const description = event.target.value;
        setValue("noteForOwner", description, { shouldValidate: true });
        setJoinProjectDetails((prevState) => ({...prevState, noteDescription: description }));
    };

    //handler declare to submit the form.
    const onSubmitHandler = (e) => {
        console.log("RG: submitted!!!!", errors);
    };

    return {
        t, 
        classes,
        control,
        containerCss,
        joinProjectDetails,
        handleSubmit,
        parseStatus,
        getAllAccessRoles,
        parseStatusMessage,
        onSubmitHandler,
        projectRoleChangeHandler,
        roleDescriptionChangeHandler,
        noteDescriptionChangeHandler,
        closeJoinProjectDialogHandler
    };
};

export default useRequestToJoinProject;
