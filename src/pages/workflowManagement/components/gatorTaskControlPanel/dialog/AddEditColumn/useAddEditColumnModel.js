import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';
import { closeAddEditColumn, createColumn, editColumn } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';
import { createSelector } from "@reduxjs/toolkit";

const useAddEditColumnModel = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const getGatorStore = createSelector(
        (state)=> state.gatorStore,(store) => ({
                open: store.addEditColumn.open,
                isEdit: store.addEditColumn.isEdit,
                columnName: store.addEditColumn.columnName,
                description: store.addEditColumn.description,
                gatorColumns: store.gatorRenderData?.columns || []
        })
    );
    const {open, isEdit, columnName, gatorColumns, description} = useSelector(getGatorStore);
    
    useEffect(() => {
        setValue("name", columnName);
        setValue("description", description);
    }, [columnName, description]);

    const schemaDetails = {
        name: yup.string()
            .required(t("ControlPanel.NameRequired"))
            .test('column-existance-validation', t("ControlPanel.NameExists"), function (value) {
                if(isEdit){
                    return true;
                }
                const column = gatorColumns?.find((col) => col.sourceDisplayName.toLowerCase() === value.toLocaleLowerCase())
                return column === undefined;
            }).trim(),
    };

    const schema = yup.object().shape(schemaDetails);
    const {
        handleSubmit,
        formState: { errors: formErrors },
        control,
        setValue,
        reset
    } = useForm({
        resolver: yupResolver(schema),
    });

    const onCreateClickHandler = () => {
        handleSubmit((data) => {
            if(isEdit){
                dispatch(editColumn({ columnKey: columnName, columnName: data.name, description: data.description }));
            }
            else{
                dispatch(createColumn({ description: data.description, columnKey: null, columnName: data.name }));
            }
            reset();
        })();
    };

    const onCloseClickHandler = () => {
        dispatch(closeAddEditColumn());
        reset();
    };

    return {
        onCreateClickHandler,
        onCloseClickHandler,
        open, isEdit,
        formErrors,
        handleSubmit,
        control,
        setValue
    };
};

export default useAddEditColumnModel;
