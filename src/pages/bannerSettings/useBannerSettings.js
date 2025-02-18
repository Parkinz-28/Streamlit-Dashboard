import * as yup from "yup";
import { useForm } from "react-hook-form";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { ENTER, BANNER_VARIENT_MAP } from "@core/constants";
import { UPDATE_BANNER_SETTINGS } from "@core/services/dataService/projects/mutations";
import { GET_BANNER_TYPE, GET_BANNER } from "@core/services/dataService/shared/queries";
import { useNavigate, useBlocker } from "react-router-dom";
import ROUTECONSTANT from "@core/routeConstants";
import { convertYYYMMDDFormat, convertTime, formatEndTime } from "@pages/Utilities/banner.utils";
import { setBannerPageDirty } from "@pages/workflowManagement/components/store/workspaceSlice";
import useConfirmationService from "@core/utilities/useConfirmationService";

const useBannerSettings = () => {
  const { t } = useTranslation();
  const controlerName = {
    inputName: "inputName",
    startDate: "startDate",
    startTime: "startTime",
    endTime: "endTime",
    endDate: "endDate"
  }
  const dispatch = useDispatch();
  const Navigate = useNavigate();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const { displayCannotSaveConfirmation } = useConfirmationService();

  const [getBannerDetails, { loading: loadingDetails }] = useLazyQuery(GET_BANNER, { fetchPolicy: 'no-cache' });
  const [getBannerType, { loading: loadingType }] = useLazyQuery(GET_BANNER_TYPE, { fetchPolicy: 'no-cache' });
  const [updatedBanner, setUpdatedBanner] = useState({})
  const [updatedTypes, setUpdatedTypes] = useState([]);

  const [bannerSetting] = useMutation(UPDATE_BANNER_SETTINGS);
  const isBannerDirty = useSelector((state) => state.workspaceStore.IsBannerSettingDirty);
  const loading = loadingDetails && loadingType;

  const blocker = useBlocker(
    ({currentLocation, nextLocation}) =>
      isBannerDirty && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    getBannerDetailsOutput();
    function onKeyDownInput(event) {
      if (event.key === ENTER) {
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", onKeyDownInput)
    return () => { document.removeEventListener("keydown", onKeyDownInput) };

  }, []);

  useEffect(() => {
    if (isBannerDirty) {
      window.addEventListener("beforeunload", handleLeavePage);
    }
    return () => {
      window.removeEventListener("beforeunload", handleLeavePage);
    };
  }, [isBannerDirty]);

  useEffect(() => {
    if (blocker.state === "blocked") {
      displayCannotSaveConfirmation({
        titleId: t("ControlPanel.DiscardChanges"),
        message: t("Global.DirtyWarningMsg"), onSubmitCallBackFn: handleDiscardConfirmation,
        onCloseCallBackFn: () => { blocker.reset() }
      })
    }
  }, [blocker.state]);

  useEffect(() => {
    return () => {
      // do clean up dispatches here
      dispatch(setBannerPageDirty(false));
    } 
  }, [])

  // function to check for dirty and display popup when user tries to refresh page
  const handleLeavePage = (e) => {
    let confirmationMessage = t("VectorGeneratoreDirtyWarningMsg");
    e.returnValue = confirmationMessage;
    return confirmationMessage;
  };

  const getBannerDetailsOutput = () => {
    let object;
    getBannerDetails().then((res) => {
      const resp = res?.data?.banner[0]
      const endDate = resp?.end_date ?? new Date(new Date().setDate(new Date().getDate() + 3));
      const startDate = resp?.start_date ?? convertYYYMMDDFormat(new Date());
      object = {
        "bannerText": resp?.banner_text,
        "bannerActivate": resp?.is_active,
        "type": BANNER_VARIENT_MAP[resp?.banner_type] || resp?.banner_type.toLowerCase(),
        "startDate": new Date(startDate),
        "endDate": new Date(endDate),
        "startTime": formatEndTime(resp?.start_time),
        "endTime": formatEndTime(resp?.end_time)
      };
      setUpdatedBanner(object);
      setValue(controlerName.inputName, object.bannerText !== '', {
        shouldValidate: true,
      })
      setValue(controlerName.startTime, object.startTime, {
        shouldValidate: false,
      })
      setValue(controlerName.endTime, object.endTime, {
        shouldValidate: false,
      })
      getBannerType().then((value) => {
        const resp = value?.data?.banner_type.map(data => {
          const varient = BANNER_VARIENT_MAP[data.type] || data.type.toLowerCase();
          return {
            "label": data?.type,
            "value": varient,
            "selected": varient == object?.type.toLowerCase()
          }
        });
        setUpdatedTypes(resp);
      });
    })
  }
  /**
   * validation msg 
   */
  let schemaDetails = {
    inputName: yup.string().required(t("BannerSettings.EnterBannerText")).max(280, t("BannerSettings.BannerTextMsg")).trim().test(t("BannerSettings.BannerText"), t("BannerSettings.EnterBannerText"), () => {
      return updatedBanner.bannerText !== "";
    }),
    startDate: yup.date().test(t("BannerSettings.CompareDate"), t("BannerSettings.StartDateErrorMsg"), (value) => {
      value = value ?? updatedBanner.startDate
      const updatedStartDate = `${convertYYYMMDDFormat(value)}`;
      const updatedEndDate = `${convertYYYMMDDFormat(updatedBanner.endDate)}`;
      const startTime = `${convertTime(watch(controlerName.startTime))}`;
      const endTime = `${convertTime(watch(controlerName.endTime))}`;
      if (updatedStartDate <= updatedEndDate) {
        clearErrors(controlerName.endDate);
      };
      if (startTime < endTime) {
        clearErrors(controlerName.startTime);
        clearErrors(controlerName.endTime);
      };
      return updatedStartDate <= updatedEndDate;
    }).test(t("BannerSettings.CompareDate"), t("BannerSettings.currentStartDate"),()=>{
      const updatedStartTime = `${convertYYYMMDDFormat(updatedBanner?.startDate)}`;
      const getCurrentDateTime = `${convertYYYMMDDFormat(new Date())}`
      return updatedStartTime >= getCurrentDateTime;
    }),
    endDate: yup.date().test(t("ComparesDate"), t("BannerSettings.EndDateErrorMsg"), (value) => {
      value = value ?? updatedBanner.endDate
      const updatedStartDate = `${convertYYYMMDDFormat(watch(controlerName?.startDate) ?? updatedBanner.startDate)}`;
      const updatedEndDate = `${convertYYYMMDDFormat(value)}`;
      const startTime = `${convertYYYMMDDFormat(watch(controlerName?.startDate) ?? updatedBanner.startDate)}${convertTime(watch(controlerName.startTime))}`;
      const endTime = `${convertYYYMMDDFormat(watch(controlerName?.endDate) ?? updatedBanner.endDate)}${convertTime(watch(controlerName.endTime))}`
      if (updatedStartDate <= updatedEndDate) {
        clearErrors(controlerName.startDate);
      };
      if (startTime < endTime) {
        clearErrors(controlerName.startTime);
        clearErrors(controlerName.endTime);
      };
      return updatedStartDate <= updatedEndDate;
    }).test(t("CompDate"), t("BannerSettings.currentEndDate"),()=>{
      const updatedEndTime = `${convertYYYMMDDFormat(watch(controlerName?.endDate) ?? updatedBanner?.endDate)}`;
       const getCurrentDateTime = `${convertYYYMMDDFormat(new Date())}`
      return updatedEndTime >= getCurrentDateTime;
    }),
    startTime: yup.object().shape({
      hours: yup.number().required(),
      minutes: yup.number().required(),
      seconds: yup.number().required()
    }).test(t("BannerSettings.StartTimeTest"), t("BannerSettings.StartTimeValidationMsg"), (value) => {
      return isValidTime(value, updatedBanner.endTime);
    }),
    endTime: yup.object().shape({
      hours: yup.number().required(),
      minutes: yup.number().required(),
      seconds: yup.number().required()
    }).test(t("BannerSettings.EndTimeTest"), t("BannerSettings.EndTimeValidationMsg"), (value) => {
      return isValidTime(updatedBanner.startTime, value);
    }
    )
  };

  const isValidTime = (startTime, endTime) => {
    const { startDate, endDate } = updatedBanner;
    const updatedStartTime = `${convertYYYMMDDFormat(watch(controlerName?.startDate) ?? startDate)}T${convertTime(startTime)}`;
    const updatedEndTime = `${convertYYYMMDDFormat(watch(controlerName?.endDate) ?? endDate)}T${convertTime(endTime)}`;
    if (updatedStartTime < updatedEndTime) {
      clearErrors(controlerName.startTime);
      clearErrors(controlerName.endTime);
    }
    return updatedEndTime > updatedStartTime;
  };
  const schema = yup.object().shape(schemaDetails);
  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    clearErrors,
    watch
  } = useForm({
    resolver: yupResolver(schema),
  });

  /**
   * function to submit banner setting page
   */
  const onSubmit = (e) => {
    if (!updatedBanner.bannerActivate) {
      e?.preventDefault();
    }
    let getBannerResponse;
    dispatch(setBannerPageDirty(false));
    const getType = Object.keys(BANNER_VARIENT_MAP).find(key => ((BANNER_VARIENT_MAP[key] === updatedBanner.type)));

    getBannerResponse = bannerSetting({
      variables: {
        endDate: convertYYYMMDDFormat(updatedBanner.endDate),
        startDate: convertYYYMMDDFormat(updatedBanner.startDate),
        activeBanner: updatedBanner.bannerActivate,
        bannerText: updatedBanner.bannerText,
        endTime: `${updatedBanner?.endTime?.hours}:${updatedBanner?.endTime?.minutes}:${updatedBanner?.endTime?.seconds}`,
        startTime: `${updatedBanner?.startTime?.hours}:${updatedBanner?.startTime?.minutes}:${updatedBanner?.startTime?.seconds}`,
        type: getType || updatedBanner.type.charAt(0).toUpperCase() + updatedBanner.type.slice(1)
      }
    }
    );
    getBannerResponse?.then(
      (res) => {
        Navigate(`/${ROUTECONSTANT.PROJECT}`);
        displaySuccessSnackBar(t("SnackBar.SettingsSaved"));
      }).catch((error) => {
        displayErrorSnackBar(t("SnackBar.ErrorMsgBanner"));
      })
  };

  /**
   *  function for type change 
   */
  const handleTypeChange = (value) => {
    dispatch(setBannerPageDirty(true));
    setUpdatedBanner(prevState => ({ ...prevState, ["type"]: BANNER_VARIENT_MAP[value] || value?.toLowerCase() }));
  };

  /**
   * toggle function for activate banner
   */
  const handleSwitch = () => {
    dispatch(setBannerPageDirty(true));
    setUpdatedBanner(prevState => ({ ...prevState, ["bannerActivate"]: !updatedBanner.bannerActivate }));
    if (updatedBanner.bannerActivate === true) {
      clearErrors(controlerName.endDate);
      clearErrors(controlerName.startDate);
      clearErrors(controlerName.endTime);
      clearErrors(controlerName.startTime);
      clearErrors(controlerName.inputName);
    }
  };

  const bannerTextOnChange = (event) => {
    dispatch(setBannerPageDirty(true));
    const targetValue = event.target.value;
    setUpdatedBanner(prevState => ({ ...prevState, ["bannerText"]: targetValue }));
  };

  /**
   *function for date change 
  */
  const datePickerChange = (date, name) => {
    dispatch(setBannerPageDirty(true));
    setUpdatedBanner(prevState => ({ ...prevState, [name]: new Date(date) }));
    setValue(name, date, {
      shouldValidate: true,
    });
  };

  const handleTimeChange = (time, name) => {
    dispatch(setBannerPageDirty(true));
    setValue(name, time, {
      shouldValidate: true,
    });
    setUpdatedBanner(prevState => ({ ...prevState, [name]: time }));
  };

  const inputBlur = (event, value) => {
    const targetValue = event?.target?.value;
    setUpdatedBanner(prevState => ({ ...prevState, ["bannerText"]: targetValue }));
    setValue(controlerName.inputName, value, {
      shouldValidate: true,
    });
  };

  const handleDiscardConfirmation = () => {
    blocker.proceed();
  }

  return {
    updatedBanner, loading, updatedTypes, controlerName, handleTypeChange,
    handleSwitch, handleTimeChange, inputBlur, onSubmit, handleSubmit, errors, bannerTextOnChange,
    datePickerChange, control
  }
}
export default useBannerSettings;