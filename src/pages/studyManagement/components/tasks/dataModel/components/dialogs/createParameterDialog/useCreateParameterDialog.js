import { useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { useQuery } from "@apollo/client";

import { INVALID, VALID, CLOSE, MAX_DESCRIPTION_LIMIT } from "@core/constants";
import { GET_ALL_PROPERTIES } from "@core/services/dataService/studyManagement/queries";

const useDataModelParameters = (props) => {
    const [openConfirmationDialog, setConfirmationDialog] = useState(false);
    const [propertiesData, setPropertiesData] = useState([]);
    const { data, loading, error } = useQuery(GET_ALL_PROPERTIES, { fetchPolicy: 'no-cache' });
    const propertyDataList = [];
    const item = data?.property_type.map((item) => {
        propertyDataList.push({ 'label': item.property_type })
    });
    const { t } = useTranslation();
    const schema = yup.object().shape({
        displayName: yup.string().required(t('EnterName')).max(60, t('NameLimitErrMessage')).trim(),
        systemName: yup.string().required(t('EnterName')).max(60, t('NameLimitErrMessage')).trim(),
        description: yup.string().max(MAX_DESCRIPTION_LIMIT, t('DescriptionLimitErrMessage')).nullable(),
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
        return errors?.[name] ? INVALID : VALID;
    };
    const parseStatusMessage = (name) => {
        // Return the error message if it exists, or an empty string if there is no error.
        return errors?.[name]?.message || "";
    };
    const onSubmit = (data) => {

    };

    const handleClose = () => {
        if (getValues('displayName') || getValues('systemName')
            || getValues('description') || propertiesData.length !== 0) {
            setConfirmationDialog(true);
        } else {
            props.closeDialog(CLOSE);
            reset();
        }
    }
    const selectNewProperty = (item) => {
        setPropertiesData(propertiesData => [...propertiesData, item]);
    };
    const removeProperty = (item) => {
        setPropertiesData(propertiesData =>
            propertiesData.filter(element => {
                return element !== item;
            }),
        );
    };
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
        setConfirmationDialog,
        selectNewProperty,
        propertiesData,
        removeProperty,
        propertyDataList
    };
};

export default useDataModelParameters;