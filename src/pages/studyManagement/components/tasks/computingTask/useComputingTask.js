import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from 'react-i18next';
import { INVALID, VALID } from "../../../../../core/constants";

const useComputingTask = (props) => {
  const { t } = useTranslation();

  const schema = yup.object().shape({
    name: yup.string().required(t('StudyNameReqMessage')).max(60, t('NameLimitErrMessage')).trim(),
    // description: yup.string().max(500, t('DescriptionLimitErrMessage')).nullable(),
  });

  const {
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
    getValues
  } = useForm({
    resolver: yupResolver(schema)
  });

  const onSubmit = (data) => {
    console.log("data", data);
    console.log("data called");
  };

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || "";
  };

  return {
    handleSubmit, control, reset, setValue, getValues, parseStatus, parseStatusMessage, onSubmit,
  };
};
export default useComputingTask;