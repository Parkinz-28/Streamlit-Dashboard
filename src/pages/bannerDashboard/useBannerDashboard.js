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
import { setHomeButtonClicked, setWorkSpaceStatus, setProjectIconClick } from "@pages/workflowManagement/workspaceManagementSlice";
import { useNavigate } from "react-router-dom";
import ROUTECONSTANT from "@core/routeConstants";
import { convertYYYMMDDFormat, convertTime, formatEndTime } from "@pages/Utilities/banner.utils";

const useBannerDashboard = () => {
  const { t } = useTranslation();
  const controlerName = {
    inputName: "inputName",
    startDate: "startDate",
    startTime: "startTime",
    endTime: "endTime"
  }
  const dispatch = useDispatch();
  const Navigate = useNavigate();
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const [getBannerDetails, { loading: loadingDetails }] = useLazyQuery(GET_BANNER, { fetchPolicy: 'no-cache' });
  const [getBannerType, { loading: loadingType }] = useLazyQuery(GET_BANNER_TYPE, { fetchPolicy: 'no-cache' });
  const [updatedBanner, setUpdatedBanner] = useState({})

  const [bannerSetting] = useMutation(UPDATE_BANNER_SETTINGS);
  const hvdcButtonClicked = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.homeButtonClicked
  );
  const projectIconClick = useSelector(
    (workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo.projectIconClick
  );
  const [updatedTypes, setUpdatedTypes] = useState([]);
  const [openConfirmationDialog, setOpenConfirmationDialog] = useState(false);
  const [isDirty, setIsDirty] = useState(false)

  const loading = loadingDetails && loadingType;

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
    if (isDirty) {
      window.addEventListener("beforeunload", handleLeavePage);
    }
    return () => {
      window.removeEventListener("beforeunload", handleLeavePage);
    };
  }, [isDirty]);

  // function to check for dirty and display popup when user tries to refresh page
  const handleLeavePage = (e) => {
    let confirmationMessage = t("VectorGeneratoreDirtyWarningMsg");
    e.returnValue = confirmationMessage;
    return confirmationMessage;
  };

  useEffect(() => {
    if (hvdcButtonClicked && projectIconClick) {
      setOpenConfirmationDialog(true);
    };
  }, [hvdcButtonClicked, projectIconClick]);

  const getBannerDetailsOutput = () => {
    let object;
    getBannerDetails().then((res) => {
      const resp = res?.data?.banner[0]
      object = {
        "bannerText": resp?.banner_text,
        "bannerActivate": resp?.is_active,
        "type": BANNER_VARIENT_MAP[resp?.banner_type] || resp?.banner_type.toLowerCase(),
        "startDate": new Date(resp?.start_date),
        "endDate": new Date(resp?.end_date),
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
    inputName: yup.string().required(t("EnterBannerText")).max(280, t("BannerTextMsg")).trim(),
    startDate: yup.date().test(t("CompareDate"), t("StartDateErrorMsg"), (value) => {
      value = value ?? updatedBanner.startDate
      const updatedStartDate = `${convertYYYMMDDFormat(value)}`;
      const updatedEndDate = `${convertYYYMMDDFormat(updatedBanner.endDate)}`;
      return updatedStartDate <= updatedEndDate;
    }),
    startTime: yup.object().shape({
      hours: yup.number().required(),
      minutes: yup.number().required(),
      seconds: yup.number().required()
    }).test(t("StartTimeTest"), t("StartTimeValidationMsg"), (value) => {
      return isValidTime(value, updatedBanner.endTime);
    }),
    endTime: yup.object().shape({
      hours: yup.number().required(),
      minutes: yup.number().required(),
      seconds: yup.number().required()
    }).test(t("EndTimeTest"), t("EndTimeValidationMsg"), (value) => {
      return isValidTime(updatedBanner.startTime, value);
    }
    )
  };

  const isValidTime = (startTime, endTime, validateStartTime = true) => {
    const { startDate, endDate } = updatedBanner;
    const updatedStartTime = `${convertYYYMMDDFormat(startDate)}T${convertTime(startTime)}`;
    const updatedEndTime = `${convertYYYMMDDFormat(endDate)}T${convertTime(endTime)}`;
    if (validateStartTime) return updatedStartTime < updatedEndTime
    return updatedEndTime > updatedStartTime;
  };

  const schema = yup.object().shape(schemaDetails);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue
  } = useForm({
    resolver: yupResolver(schema),
  });

  /**
   * function to submit banner setting page
   */
  const onSubmit = () => {
    let getBannerResponse;
    dispatch(setWorkSpaceStatus(true));
    dispatch(setProjectIconClick(false));
    dispatch(setHomeButtonClicked(false));
    const getType = Object.keys(BANNER_VARIENT_MAP).find(key => ((BANNER_VARIENT_MAP[key] === updatedBanner.type)));
    const timeCheck = isValidTime(updatedBanner.startTime, updatedBanner.endTime);

    if (updatedBanner.bannerText !== '' && timeCheck || (!isDirty && updatedBanner.bannerText == '')) {
      getBannerResponse = bannerSetting({
        variables: {
          endDate: new Date(updatedBanner.endDate).toString(),
          startDate: new Date(updatedBanner.startDate).toString(),
          activeBanner: updatedBanner.bannerActivate,
          bannerText: updatedBanner.bannerText,
          endTime: `${updatedBanner?.endTime?.hours}:${updatedBanner?.endTime?.minutes}:${updatedBanner?.endTime?.seconds}`,
          startTime: `${updatedBanner?.startTime?.hours}:${updatedBanner?.startTime?.minutes}:${updatedBanner?.startTime?.seconds}`,
          type: getType || updatedBanner.type.charAt(0).toUpperCase() + updatedBanner.type.slice(1)
        }
      }
      );
    } else {
      setValue(controlerName.inputName, updatedBanner.bannerText, { shouldValidate: true });
      setValue(controlerName.endTime, updatedBanner.endTime, { shouldValidate: true });
    }
    getBannerResponse?.then(
      (res) => {
        Navigate(`/${ROUTECONSTANT.PROJECT}`)
        displaySuccessSnackBar(t("SettingsSaved"))
      }).catch((error) => {
        displayErrorSnackBar(error)
      })
  };

  /**
   *  function for type change 
   */
  const handleTypeChange = (value) => {
    setIsDirty(true);
    setUpdatedBanner(prevState => ({ ...prevState, ["type"]: BANNER_VARIENT_MAP[value] || value.toLowerCase() }))
    dispatch(setWorkSpaceStatus(false));
  };

  /**
   * toggle function for activate banner
   */
  const handleSwitch = () => {
    setIsDirty(true);
    setUpdatedBanner(prevState => ({ ...prevState, ["bannerActivate"]: !updatedBanner.bannerActivate }))
    dispatch(setWorkSpaceStatus(false));
  };

  const bannerTextOnChange = (event) => {
    setIsDirty(true);
    const targetValue = event.target.value;
    dispatch(setWorkSpaceStatus(false));
    setValue(controlerName.inputName, targetValue, {
      shouldValidate: true,
    })
    setUpdatedBanner(prevState => ({ ...prevState, ["bannerText"]: targetValue }))
  };

  const onConfirmation = () => {
    dispatch(setWorkSpaceStatus(true));
    dispatch(setHomeButtonClicked(false));
    Navigate(`/${ROUTECONSTANT.PROJECT}`)
  };

  const closeConfirmation = () => {
    setOpenConfirmationDialog(false);
    dispatch(setProjectIconClick(false));
  };

  /**
   *function for date change 
  */
  const datePickerChange = (date) => {
    setIsDirty(true);
    setUpdatedBanner(prevState => ({ ...prevState, ["endDate"]: new Date(date) }))
    dispatch(setWorkSpaceStatus(false));
  };

  const dataPickerChangeFirst = (date) => {
    setIsDirty(true);
    setUpdatedBanner(prevState => ({ ...prevState, ["startDate"]: new Date(date) }))
    setValue(controlerName.startDate, date, {
      shouldValidate: true,
    })
    dispatch(setWorkSpaceStatus(false));
  };

  const handleStartTime = (time) => {
    setIsDirty(true);
    dispatch(setWorkSpaceStatus(false));
    setValue(controlerName.startTime, time, {
      shouldValidate: true,
    })
    setUpdatedBanner(prevState => ({ ...prevState, ["startTime"]: time }))
  };
  const handleEndTIme = (time) => {
    setIsDirty(true);
    dispatch(setWorkSpaceStatus(false));
    setValue(controlerName.endTime, time, {
      shouldValidate: true,
    })
    setUpdatedBanner(prevState => ({ ...prevState, ["endTime"]: time }))
  };

  const inputBlur = (event, value) => {
    const targetValue = event?.target?.value
    setUpdatedBanner(prevState => ({ ...prevState, ["bannerText"]: targetValue }))
    setValue(controlerName.inputName, value, {
      shouldValidate: true,
    })
  };

  return {
    updatedBanner, loading, updatedTypes, openConfirmationDialog, controlerName,
    handleSwitch, handleStartTime, inputBlur, onSubmit, handleSubmit, errors,
    datePickerChange, dataPickerChangeFirst, closeConfirmation, handleEndTIme, control,
    bannerTextOnChange, handleTypeChange, onConfirmation,
  }
}
export default useBannerDashboard;