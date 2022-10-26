import React, { useEffect, useState } from "react";
import { useMutation } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { CREATE_STUDY_GROUP, UPDATE_STUDY_GROUP } from "../../../../../core/services/dataService/studyManagement/mutations";
import { INVALID, VALID, ERROR, CLOSE, SUCCESS, NAME_SCHEMA, DESCRIPTION } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';


const useCreateEditStudyGroup = (props) => {
    const [createStudyGroupData] = useMutation(CREATE_STUDY_GROUP);
    const [updateStudyGroupData] = useMutation(UPDATE_STUDY_GROUP);


    const { t } = useTranslation();
    const { studyId, editGroup, closeDialog } = props;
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
                closeDialog(SUCCESS);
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
            createStudyGroupResponce.then(() => {
                closeDialog(SUCCESS);
            }, () => {
                closeDialog(ERROR);
            });
        }
        return false;
    };

    const handleClose = () => {
        if (getValues('name') || getValues('description')) {
            const confirmText = t('OnCancelConfimationMessage')
            const res = window.confirm(confirmText);
            if (res) {
                closeDialog(CLOSE);
                reset();
            }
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
        handleClose
    };
};

export default useCreateEditStudyGroup;