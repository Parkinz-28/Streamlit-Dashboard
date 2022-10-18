import React, { useState } from "react";
import { useMutation } from "@apollo/client";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { CREATE_STUDY_GROUP } from "../../../../../core/services/dataService/studyManagement/mutations";
import { useTranslation } from 'react-i18next';


const useCreateEditStudyGroup = (props) => {
    const [createStudyGroupData, { data, loading, error }] = useMutation(CREATE_STUDY_GROUP);
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const { t } = useTranslation();

    const handleSnackClose = (event, reason) => {
        if (reason === "clickaway") return;
        setOpenSnack(false);
    };

    const schema = yup.object().shape({
        name: yup.string().required(t('EnterName'))
    });
    const {
        handleSubmit,
        formState: { errors },
        control,
        setValue,
        reset
    } = useForm({
        resolver: yupResolver(schema)
    });
    const parseStatus = (name) => {
        return errors?.[name] ? "invalid" : "valid";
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
                    study_id: 22,
                    name: data.name,
                    description: data.description,
                }
            }
        });
        createStudyGroupResponce.then(() => {
            setVariant('success');
            setSnackMessage(t('studyGroupDialogSnackSuccesMessage'));
            setOpenSnack(true);
            props.setOpen(false);
        }, () => {
            setVariant('error');
            setSnackMessage(t('studyGroupDialogSnackErrorMessage'));
            setOpenSnack(true);
        });
        return false;
    };

    const handleClose = () => {
        const confirmText = t('studyGroupDialogCancelConfirmation')
        const res = window.confirm(confirmText);
        if (res) {
            props.setOpen(false);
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
        openSnack,
        handleSnackClose,
        variant,
        snackMessage,
        handleClose
    };
};

export default useCreateEditStudyGroup;
