import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";

const useNewParameter = (props) => {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dataType, setDataType] = useState(''); 
  const [unit, setUnit] = useState(''); 
  const [errors, setErrors] = useState({});
  const [isDescriptionError , setIsdescriptionError] = useState(false);
  const [isUnitDisabled, setIsUnitDisabled] = useState(false);
  const schemaDetails = {
    description: yup
      .string()
      .matches(/^\s*\w+\s*$/) // At least one word is required
      .required(t("DescriptionRequired")),
    dataType: yup.string().required(t("DataTypeRequired")),
    unit: yup.string().required(t("UnitRequired")),
    name: yup.string().required(t("NameRequired")),
  };

  const schema = yup.object().shape(schemaDetails);
  const {
    handleSubmit,
    formState: { errors: formErrors },
    control
  } = useForm({
    resolver: yupResolver(schema),
  });

  const createNewData = () => {
    handleSubmit((data) => {
      props.setOpenNewParaView(false);
    })();
  };

  const handleDataTypeChange = (value) => {
    setDataType(value);
  };
  const handleUnitChanges = (value) => {
    setUnit(value);
  };
  useEffect(() => {
  }, [dataType, unit]);

  return {
    description,
    dataType, 
    unit, 
    createNewData,
    handleDataTypeChange,
    isUnitDisabled,
    handleUnitChanges,
    formErrors,
    handleSubmit,
    control,
    isDescriptionError,
    setIsdescriptionError
  };
};

export default useNewParameter;
