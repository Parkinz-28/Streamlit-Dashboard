import { useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@apollo/client";
import * as yup from "yup";

import { CREATE_STUDY_GROUP, UPDATE_STUDY_GROUP } from "@core/services/dataService/studyManagement/mutations";
import { INVALID, VALID, ERROR, CLOSE, SUCCESS, NAME_SCHEMA, DESCRIPTION } from "@core/constants";

const useCreateEditStudyGroup = (props) => {
    const { studyId, editGroup, closeDialog } = props;
    const [createStudyGroupData] = useMutation(CREATE_STUDY_GROUP);
    const [updateStudyGroupData] = useMutation(UPDATE_STUDY_GROUP);
    const [openConfirmationDialog, setConfirmationDialog] = useState(false);


    const { t } = useTranslation();

    const schema = yup.object().shape({
        name: yup.string().required(t('EnterName')).max(60, t('NameLimitErrMessage')).trim(),
        description: yup.string().max(500, t('DescriptionLimitErrMessage')).nullable(),
    });
    const {
        handleSubmit,
        formState: { errors },
        control,
        setValue,
        reset,
        getValues
    } = useForm({
        resolver: yupResolver(schema)
    });

    useEffect(() => {
        if (Object.keys(editGroup).length !== 0) {
            setValue(NAME_SCHEMA, editGroup.name);
            setValue(DESCRIPTION, editGroup.description);
        }
    }, []);

    const parseStatus = (name) => {
        return errors?.[name] ? INVALID : VALID;
    };
    const parseStatusMessage = (name) => {
        // Return the error message if it exists, or an empty string if there is no error.
        return errors?.[name]?.message || "";
    };
    const onSubmit = (data) => {
        if (errors.length) {
            return
        }
        if (Object.keys(editGroup).length !== 0) {
            const updateStudyGroupResponce = updateStudyGroupData({
                variables: {
                    "study_resource_group_id": editGroup.study_resource_group_id,
                    "study_resource_group": {
                        name: data.name,
                        description: data.description
                    }
                }
            });
            updateStudyGroupResponce.then(() => {
                let saveObj = {
                    description: data.description,
                    name: data.name,
                    study_resource_group_id: editGroup.study_resource_group_id
                }
                closeDialog(SUCCESS, saveObj);
            }, () => {
                closeDialog(ERROR);
            });
        } else {
            const createStudyGroupResponce = createStudyGroupData({
                variables: {
                    objects: {
                        study_id: studyId,
                        name: data.name,
                        description: data.description
                    }
                }
            });
            createStudyGroupResponce.then((res) => {

                let saveObj = {
                    description: data.description,
                    name: data.name,
                    study_resource_group_id: res.data.insert_study_resource_group.returning[0].study_resource_group_id
                }
                closeDialog(SUCCESS, saveObj);
            }, () => {
                closeDialog(ERROR);
            });
        }
        return false;
    };

    const handleClose = () => {
        if ((editGroup.name != getValues(NAME_SCHEMA)) || (editGroup.description != getValues(DESCRIPTION))) {
            setConfirmationDialog(true);
        } else {
            closeDialog(CLOSE);
            reset();
        }

    }

    return {
        onSubmit,
        setValue,
        errors,
        control,
        parseStatusMessage,
        parseStatus,
        handleSubmit,
        handleClose,
        openConfirmationDialog,
        setConfirmationDialog
    };
};

export default useCreateEditStudyGroup;