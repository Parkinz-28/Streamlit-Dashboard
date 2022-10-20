import React, { useState } from "react";
import { useMutation } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { CREATE_STUDY_GROUP } from "../../../../../core/services/dataService/studyManagement/mutations";
import { INVALID, VALID, ERROR, CLOSE, SUCCESS } from "../../../../../core/constants";
import { useTranslation } from 'react-i18next';


const useCreateEditStudyGroup = (props) => {
    const [createStudyGroupData, { data, loading, error }] = useMutation(CREATE_STUDY_GROUP);
    const { t } = useTranslation();

    const schema = yup.object().shape({
        name: yup.string().required(t('EnterName'))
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
    const parseStatus = (name) => {
        return errors?.[name] ?  INVALID : VALID;
    };
    const parseStatusMessage = (name) => {
        return errors?.[name]?.message || "";
    };
    const onSubmit = (data) => {
        if (errors.length) {
            return
        }
        const createStudyGroupResponce = createStudyGroupData({
            variables: {
                objects: {
                    study_id: props.studyId,
                    name: data.name,
                    description: data.description
                }
            }
        });
        createStudyGroupResponce.then(() => {
            props.closeDialog(SUCCESS);
        }, () => {
            props.closeDialog(ERROR);
        });
        return false;
    };

    const handleClose = () => {
        if(getValues('name') || getValues('description')) {
            const confirmText = t('OnCancelConfimationMessage')
            const res = window.confirm(confirmText);
            if (res) {
                props.closeDialog(CLOSE);
                reset();
            }
        } else {
            props.closeDialog(CLOSE);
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