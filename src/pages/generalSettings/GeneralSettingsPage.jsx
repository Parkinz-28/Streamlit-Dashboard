import React from "react";
import { useForm, useFieldArray } from "react-hook-form";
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
import { GET_GENERAL_SETTINGS_DETAILS } from "@core/services/dataService/workSpace/queries";
import { UPDATE_GENERAL_SETTINGS } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from "@core/utilities/useSnackBarService";
import PropTypes from "prop-types";
import LinksContainer from "./LinksContainer";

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

  const controllerName = {
    siteTitle: "siteTitle",
    links: "links",
  };

  const schemaDetails = {
    siteTitle: yup.object().shape({
      value: yup
        .string()
        .required(t("Enter Site Title"))
        .min(1, t("Enter Site Title")),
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
  
  const { data: settingsDetails, loading } = useQuery(GET_GENERAL_SETTINGS_DETAILS, 
  { 
      fetchPolicy: "network-only",
      onCompleted: (data) => {
        if (data?.general_settings) {
          const siteTitleData = data.general_settings.find(
            (item) => item.setting_name === "Site Title"
          );

          if (siteTitleData) {
            setValue(controllerName.siteTitle, {
              label: siteTitleData.setting_name,
              value: siteTitleData.setting_value
            });
            dispatch(setSiteTitle(siteTitleData.setting_value));
          }

          const linksData = data.general_settings
            .filter((item) => item.setting_name !== "Site Title")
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
    formState: { errors },
    setValue,
    control,
    watch,
    trigger
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      siteTitle: { value: "" }, // Ensure it's an object
      links: [],
    },
  });

  const { fields } = useFieldArray({
    control,
    name: controllerName.links,
  });

  const onSubmit = (data) => {
    const settingsToUpdate = [];
  
    // Add the siteTitle separately
    settingsToUpdate.push({
      setting_name: "Site Title", 
      setting_value: data.siteTitle.value,
    });
  
    // Add only the links to the settingsToUpdate array
    data.links.forEach((link) => {
      if (link.label && link.value) { 
        settingsToUpdate.push({
          setting_name: link.label,
          setting_value: link.value,
        });
      }
    });
  
    // Update settings through mutation
    updateMultipleSettings({
      variables: {
        settings: settingsToUpdate,
      },
      onCompleted: () => {
        dispatch(setSiteTitle(data.siteTitle.value));
        document.title = data.siteTitle.value;
        displaySuccessSnackBar("Settings updated successfully");
      },
      onError: (error) => {
        displayErrorSnackBar("Error updating settings", error.message);
      },
    });
  };

  const onInputChange = (label, value) => {
    const updatedLinks = watch("links").map((link) =>
      link.label === label ? { ...link, value } : link
    );

    setValue("links", updatedLinks);
  };

  const handleBlur = (label, value) => {
    trigger(`links.${fields.findIndex((field) => field.label === label)}.value`);
  };
  

  return (
    <>
    {loading ? (
      <HvLoading id={"loading"} className={classes.loadingStyle}></HvLoading>
    ) : (
    <HvContainer className={classes.bannerContainer} disableGutters>
      <form onSubmit={handleSubmit(onSubmit)} mode="onBlur">
        <div id="header-bar" className={classes.headerBarContent}>
          <HvTypography id="active-banner" variant="3xlTitle" className={classes.tabTitle}>
            {t("General")}
          </HvTypography>
          <HvButton
            id="submit"
            type="submit"
            variant="primary"
          >
            {t("Save")}
          </HvButton>
        </div>
        <HvInput
          id="site-title"
          name="siteTitle.value" 
          label={t("SiteTitle")}
          disableClear
          inputProps={{ autoComplete: "off", "aria-label": t("SiteTitle") }}
          className={classes.inputDefaultStyle}
          placeholder={t("Enter site title")}
          value={watch("siteTitle.value") || ""}
          status={errors.siteTitle?.value ? "invalid" : "valid"}
          statusMessage={errors.siteTitle?.value ? t("Enter Site Title") : ""}
          onChange={(e) => setValue("siteTitle.value", e.target.value)}
          onBlur={() => trigger("siteTitle.value")}
        />
        <LinksContainer
          linksData={fields}
          errors={errors}
          onInputChange={onInputChange}
          onBlurChange={handleBlur}
        />
      </form>
    </HvContainer>
    )}
    </>
  );
};

GeneralSettingsPage.propTypes = {
  
};

export default React.memo(GeneralSettingsPage);
