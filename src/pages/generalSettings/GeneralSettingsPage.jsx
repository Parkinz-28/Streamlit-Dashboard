import React from "react";
import { useForm, useFieldArray, useController } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  HvInput,
  HvButton,
  HvTypography,
  HvContainer,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { setSiteTitle } from "@app/appSlice";
import { css } from "@emotion/css";
import { useQuery, useMutation } from "@apollo/client";
import { GET_GENERAL_SETTINGS_DETAILS } from "@core/services/dataService/shared/queries";
import { UPDATE_GENERAL_SETTINGS } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from "@core/utilities/useSnackBarService";
import LinksContainer from "./LinksContainer";
import { useBlocker } from "react-router-dom";
import useConfirmationService from "@core/utilities/useConfirmationService";

const styles = {
  bannerContainer: css({
    padding: "1px 20px",
  }),
  headerBarContent: css({
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  }),
  tabTitle: css({
    fontSize: "20px",
  }),
  inputDefaultStyle: css({
    marginBottom: "15px",
  }),
  loadingStyle: css({
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center"
  }),
};

const GeneralSettingsPage = () => {
  const { t } = useTranslation();
  const classes = styles;

  const dispatch = useDispatch();

  const blocker = useBlocker(
    ({currentLocation, nextLocation}) =>
      isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  const { displaySaveConfirmation } = useConfirmationService();

  const controllerName = {
    siteTitle: "siteTitle",
    links: "links",
  };

  const schemaDetails = {
    siteTitle: yup.object().shape({
      value: yup
        .string()
        .required(t("Enter Site title"))
        .min(1, t("Enter Site title")),
    }),
    links: yup.array().of(
      yup.object().shape({
        value: yup
          .string()
          .url(t("Enter valid URL"))
          .required((t("Enter valid URL"))),
      })
    ),
  };
  

  const schema = yup.object().shape(schemaDetails);

  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  
  const { loading } = useQuery(GET_GENERAL_SETTINGS_DETAILS, 
  { 
    fetchPolicy: "network-only",
    onCompleted: (data) => {
      if (data?.general_settings) {
        const siteTitleData = data.general_settings.find(
          (item) => item.setting_name === "Site title"
        );

        if (siteTitleData) {
          setValue(controllerName.siteTitle, {
            label: siteTitleData.setting_name,
            value: siteTitleData.setting_value
          });
          dispatch(setSiteTitle(siteTitleData.setting_value));
        }

        const linksData = data.general_settings
          .filter((item) => item.setting_name !== "Site title")
          .map((item) => ({
            label: item.setting_name,
            value: item.setting_value,
          }));

        setValue(controllerName.links, linksData);
      }
    }
  });

  const [updateMultipleSettings] = useMutation(UPDATE_GENERAL_SETTINGS);

  const {
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    control,
    reset,
    trigger,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      siteTitle: { value: "" },
      links: [{ value: "" }],
    },
    mode: "onBlur",
    reValidateMode: "onBlur",
  });

  const siteTitleController = useController({
    name: controllerName.siteTitle,
    control,
  });

  const { fields: linkFields } = useFieldArray({
    control,
    name: controllerName.links,
  });
  
  const onSubmit = async (data) => {
    const settingsToUpdate = [];
  
    settingsToUpdate.push({
      setting_name: "Site title", 
      setting_value: data.siteTitle.value,
    });
  
    data.links.forEach((link) => {
      if (link.label && link.value) { 
        settingsToUpdate.push({
          setting_name: link.label,
          setting_value: link.value,
        });
      }
    });
  
    try {
      await updateMultipleSettings({
        variables: {
          settings: settingsToUpdate,
        },
      });
      dispatch(setSiteTitle(data.siteTitle.value));
      document.title = data.siteTitle.value;
      displaySuccessSnackBar("Settings updated successfully");
      reset(data);
      return true; // Indicate success
    } catch (error) {
      displayErrorSnackBar("Error updating settings", error.message);
      return false; // Indicate failure
    }
  };

  const handleBlur = (label, value) => {
    requestAnimationFrame(() => {
      trigger(`links.${linkFields.findIndex((field) => field.label === label)}.value`);
    });
  };

  const handleSaveConfirmation = async () => {
    await handleSubmit(onSubmit)();
    blocker.proceed();
  };

  const handleDiscardConfirmation = () => {
    blocker.proceed();
  };

  return (
    <>
      {loading ? (
        <HvLoading id={"loading"} className={classes.loadingStyle}></HvLoading>
      ) : (
        <HvContainer className={classes.bannerContainer} disableGutters>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div id="header-bar" className={classes.headerBarContent}>
              <HvTypography id="active-banner" variant="3xlTitle" className={classes.tabTitle}>
                {t("ControlPanel.General")}
              </HvTypography>
              <HvButton
               id="submit"
               type="submit"
               variant="primary"
              >
                {t("Buttons.Save")}
              </HvButton>
            </div>
            <HvInput
              id="site-title"
              label={t("ControlPanel.SiteTitle")}
              disableClear
              inputProps={{ autoComplete: "off", "aria-label": t("ControlPanel.SiteTitle") }}
              className={classes.inputDefaultStyle}
              placeholder={t("Enter site title")}
              value={siteTitleController.field.value?.value || ""}
              onChange={(e) =>
                siteTitleController.field.onChange({
                  ...siteTitleController.field.value,
                  value: e.target.value,
                })
              }
              onBlur={siteTitleController.field.onBlur}
              status={errors.siteTitle?.value ? "invalid" : "valid"}
              statusMessage={errors.siteTitle?.value?.message || ""}
            />
            <LinksContainer
              linksData={linkFields}
              errors={errors}
              onBlurChange={handleBlur}
              control={control}
            />
          </form>
          {blocker.state === "blocked" ? (
            displaySaveConfirmation({ message: "StandardizeConfirmationPopup", onSubmitCallBackFn: handleDiscardConfirmation , onSaveCallBackFn: handleSaveConfirmation,
            onCloseCallBackFn: () => { blocker.reset()}})
      ) : null}
        </HvContainer>
      )}
    </>
  );
};

export default React.memo(GeneralSettingsPage);
