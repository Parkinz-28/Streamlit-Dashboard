import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from 'react-redux';
import { INVALID, VALID } from "@core/constants";
import { createRow } from '@pages/workflowManagement/components/gatorTaskControlPanel/store/gatorSlice';

const useNewParameter = (props) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dataType, setDataType] = useState('');
  const [unit, setUnit] = useState('');
  const [errors, setErrors] = useState({});
  const [isVectorCheck, setVectorCheck] = useState(true);

  const { gatorRows } = useSelector(
    (state) => {
      const store = state.gatorStore;
      return {
        gatorRows: store.gatorRenderData?.parameters || []
      }
    }
  );

  useEffect((e) => {
    setValue(name, e?.label, { shouldValidate: true });
  }, []);

  const schemaDetails = {
    name: yup.string().test("row-existance-validation", t("ControlPanel.NameExists"), function (value) {
      const row = gatorRows?.find((ro) => ro.sourceDisplayName.toLowerCase() === value?.toLocaleLowerCase());
      return row === undefined;
    }).required(t("ControlPanel.NameRequired")).trim(),
    description: yup.string().required(t("Parameters.DescriptionRequired")).max(300, t('DescriptionError')).trim(),
    dataType: yup.string().required(t("Parameters.DataTypeRequired")),
    unit: yup.string(),
  };

  const schema = yup.object().shape(schemaDetails);

  const {
    handleSubmit,
    setValue,
    formState: { errors :formErrors},
    control,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = (data,event) => {
    event.preventDefault();
    props.setOpenNewParaView(false);
    dispatch(createRow({ rowKey: null, rowName: data.name, rowDescription: data.description, rowDataType: data.dataType, rowUnit: data.unit, rowVectorCheck: isVectorCheck }));
  };

  const updateName = (event) => {
    const enteredParameterName = event.target.value;
    setName(enteredParameterName)
  }

  const updateDescription = (event) =>{
    const enteredDescriptionVal = event.target.value;
    setDescription(enteredDescriptionVal)
  }

  const handleDataTypeChange = (e) => {
    const selectedDataType = e.label;
    setDataType(selectedDataType);
    if(selectedDataType === "String"){
      setUnit("");
    }
  };

  const handleUnitChanges = (e) => {
    const selectedUnit = e.label;
    setUnit(selectedUnit);
  };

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

  const onCheckClick = ()=>{
    setVectorCheck(!isVectorCheck);
  }

  return {
    dataType,
    unit,
    parseStatus,
    parseStatusMessage,
    onSubmit,
    updateName,
    updateDescription,
    handleDataTypeChange,
    handleUnitChanges,
    formErrors,
    handleSubmit,
    control,
    setValue,
    isVectorCheck,
    onCheckClick
  };
};

export default useNewParameter;
