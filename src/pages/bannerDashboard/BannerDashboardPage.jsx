import React from "react";
import {
  HvInput,
  HvButton,
  HvDropdown,
  HvDatePicker,
  HvTimePicker,
  HvLoading,
  HvTypography,
  HvContainer,
  HvSwitch,
  HvBannerContent,
  theme
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import useBannerDashboard from "./useBannerDashboard";
import { Info, Forwards, Home } from "@hitachivantara/uikit-react-icons";
import { ICONS } from "@assets/icons/icons";
import { parseStatus, parseStatusMessage } from "@pages/Utilities/banner.utils";
import { DEFAULT } from "@core/constants";
import { css } from "@emotion/css";

const BannerDashboardPage = (props) => {
  const {
    control,
    handleTypeChange,
    handleSubmit,
    onSubmit,
    handleSwitch,
    controlerName,
    bannerTextOnChange,
    datePickerChange,
    updatedBanner,
    loading,
    updatedTypes,
    handleTimeChange,
    inputBlur,
    errors,
    redirectToHome
  } = useBannerDashboard(props);

  const { t } = useTranslation();

  const bannerActivate = updatedBanner?.bannerActivate === true;
  const bannerText = updatedBanner?.bannerText || "";
  const styles = {
    bannerWindow: css({
      padding: "16px",
      maxHeight: "100%",
      backgroundColor: theme.colors.atmo1,
      borderTop: `2px solid ${theme.colors.atmo2}`,
    }),
    appBorder: css({
      borderTop: `2px solid ${theme.colors.atmo2}`,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
      height: "64px",
      alignItems: "center",
      backgroundColor: theme.colors.atmo1,
      maxWidth: "100%",
      padding: "16px",
      zIndex: 1,
      position: "relative",
    }),
    displayBanner: css({
      fontSize: "20px",
      fontWeight: 400,
      lineHeight: "30px",
      color: theme.colors.secondary,
      display: "flex",
      alignItems: "center",
    }),
    headerBarContent: css({
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      "& .MuiBreadcrumbs-separator": {
        marginLeft: "0px",
        marginRight: "0px"
      }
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
    inputDefaultStyle: css({
      maxWidth: "800px",
      minHeight: "56px",
      maxHeight: "64px",
      paddingRight: "16px",
      "& .HvLabel-labelDisabled": {
        color: theme.colors.secondary
      },
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvBaseInput-inputRoot": {
        height: "32px",
        border: bannerActivate ? `1px solid ${theme.colors.atmo4}` : "unset",
        "&:hover": {
          border: `1px solid ${theme.colors.base2}`,
        },
      },
      "& .HvBaseInput-input": {
        margin: bannerActivate && "0px",
        paddingLeft: bannerActivate ? "10px" : "1px",
        lineHeight: "21px"
      },
      "& .HvBaseInput-inputBorderContainer": {
        display: "none",
      },
      "& .HvBaseInput-invalid": {
        "& .HvBaseInput-inputRoot": {
         border: bannerActivate ? `1px solid ${theme.colors.negative}` : "unset",
          "&:hover": {
            border: `1px solid ${theme.colors.negative}`,
          },
        },
      },
      "& .HvWarningText-warningText": {
        color: theme.colors.brand,
      },
      "& .HvTypography-label": {
        lineHeight: "18px"
      },
      "& .HvBaseInput-inputRoot:hover": {
        border: bannerActivate ? "": "unset !important"
      }
    }),
    typeStyle: css({
      "& .HvBaseDropdown-header": {
        width: "200px"
      },
      "& .HvTypography-label": {
        lineHeight: "18px"
      },
      "& .HvBaseDropdown-selection": {
        width: "148px"
      },
      "& .HvLabel-labelDisabled": {
        color: theme.colors.secondary
      },
    }),
    timeStyle: css({
      paddingTop: "16px",
      maxWidth: "800px",
    }),
    homeButton:css({
      padding:"0px",
      minWidth:"0px",
      "& .HvButton-startIcon":{
        marginLeft: "0px"
      } 
    }),
    startDateContaner: css({
      display: "flex",
      maxHeight: "125px",
      "& .HvDatePicker-dropdown": {
        paddingBottom: "8px",
      }
    }),
    bannerContentStyle: css({
      display: "flex",
      paddingTop: "8px",
      "& .HvBannerContent-baseVariant": {
        height: "48px !important"
      },
      "& .HvActionContainer-actionContainer": {
        height: "32px",
        display: "none"
      },
      "& .HvMessageContainer-message": {
        maxWidth: "100%"
      },
      "& .HvBannerContent-message": {
        padding: "8px"
      },
      "& .HvBannerActionContainer-iconContainer":{
        display: "none"
      }
    }),
    switchStyle: css({
      display: "flex",
      paddingBottom: "16px",
      width: "135px",
      alignItems:"center",
      "& .HvTypography-body": {
        padding: "7px 0px 7px 10px",
        lineHeight: "18px"
      }
    }),
    datePickerStyle: css({
      width: "392px",
      "& .HvTypography-body": {
        color: bannerActivate ? theme.colors.secondary : theme.colors.secondary_60,
        lineHeight: "18px",
      },
      "& .HvBaseDropdown-container": {
        width: "320px",
        marginLeft: "18%"
      },
      "& .HvSingleCalendar-calendarGrid": {
        height: "233px"
      },
      "& .HvBaseDropdown-inputExtensionOpen": {
        width: "322px !important",
        height: "0px"
      },
      "& .HvWarningText-show": {
        marginTop: "-11px"
      },
      "& .HvWarningText-warningText": {
        color: theme.colors.brand,
      },
      "& .HvTypography-label": {
        lineHeight: "18px"
      },
      "& .HvLabel-labelDisabled": {
        color: theme.colors.secondary
      },
    }),
    startDateTimeStyle: css({
      paddingRight: "8px",
    }),
    timePickerStyle: css({
      width: "392px",
      "& .HvBaseDropdown-panel": {
        width: "174px",
      },
      "& .HvBaseDropdown-container": {
        paddingLeft: "55%"
      },
      "& .HvTypography-placeholderText": {
        color: bannerActivate ? theme.colors.secondary : '',
        lineHeight: "18px",
      },
      "& .HvBaseDropdown-inputExtensionOpen": {
        width: "0px !important"
      },
      "& .HvWarningText-warningText": {
        color: theme.colors.brand,
      },
      "& .HvTimePicker-formElementRoot": {
        width: "392px !important"
      },
      "& .HvTypography-label": {
        lineHeight: "18px"
      },
      "& .HvLabel-labelDisabled": {
        color: theme.colors.secondary
      },
    }),
    typeStyleRoot: css({
      paddingTop: "16px",
      width: "200px"
    }),
    previewStyle: css({
      paddingTop: "16px",
    }),
    notActivate: css({
      color: !bannerActivate ? theme.colors.secondary_60 : "",
    }),
    variantTestStyle: css({
      "& .HvTypography-body": {
        lineHeight: "21px !important"
      }
    }),
    bannerContainer: css({
      paddingTop: "1px"
    })
  };
  const classes = styles;
  return (
    <>
      {loading ? (
        <HvLoading id={"loading"} className={classes.loadingStyle}></HvLoading>
      ) : (
        <div className={classes.bannerContainer}>
          <form
            onSubmit={updatedBanner?.bannerActivate && handleSubmit(onSubmit)}
            mode="onBlur"
          >
            <HvContainer className={classes.appBorder} disableGutters={true}>
              <div id={"header-bar"} className={classes.headerBarContent}>
                <Breadcrumbs separator={<Forwards />} fontSize="medium" aria-label="breadcrumb" id="breadcrumbs-forward" >
                  <HvButton className={classes.homeButton} onClick={() => redirectToHome()} variant="secondaryGhost" startIcon={<Home />} id="home-icon"/>
                    <HvTypography
                      className={classes.displayBanner}
                      variant="highlight"
                      id={"banner-settings"}
                    >
                      <img
                      id="gridstar-setting-logo"
                      src={ICONS.GRIDSTARSETTING}
                      alt=""
                    />
                      {t("BannerSettings")}
                    </HvTypography>
                </Breadcrumbs>
                <div>
                  <HvButton
                    id={"Submit"}
                    type="submit"
                    onClick={updatedBanner?.bannerActivate === false && onSubmit}
                    variant="primary"
                  >{t("Save")}</HvButton>
                </div>
              </div>
            </HvContainer>
            <div id="studies-text" className={classes.bannerWindow}>
              <div className={classes.switchStyle}>
                <HvSwitch
                  id={"active-switchToggel"}
                  checked={bannerActivate}
                  onChange={handleSwitch}
                />
                <HvTypography id={"active-banner"}>{t("ActivateBanner")}</HvTypography>
              </div>
              <Controller
                name={controlerName.inputName}
                control={control}
                render={({ field: { name } }) => (
                  <HvInput
                    id={"banner-Text"}
                    name={name}
                    disabled={!bannerActivate}
                    label={t("BannerText")}
                    disableClear
                    inputProps={{ autoComplete: "off" }}
                    className={classes.inputDefaultStyle}
                    placeholder={t("DescriptionAreaPlaceHolder")}
                    value={bannerText}
                    status={parseStatus(errors, name)}
                    statusMessage={parseStatusMessage(errors, name)}
                    onBlur={(event, value) => inputBlur(event, value)}
                    onChange={bannerTextOnChange}
                  />
                )}
              />
              <div className={classes.typeStyleRoot}>
                <HvDropdown
                  id={"types"}
                  label={t("Type")}
                  className={classes.typeStyle}
                  disabled={!bannerActivate}
                  values={updatedTypes}
                  singleSelectionToggle={false}
                  onChange={(selecter) => handleTypeChange(selecter?.label)}
                />
              </div>
              <div className={classes.timeStyle}>
                <div className={`${classes.startDateContaner}`}>
                  <Controller
                    name={controlerName.startDate}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvDatePicker
                        id={"datePicker-first"}
                        label={t("Start")}
                        className={`${classes.datePickerStyle} ${classes.startDateTimeStyle}`}
                        calendarProps={{minimumDate: new Date()}}
                        endValue={updatedBanner.startDate}
                        disabled={!bannerActivate}
                        value={updatedBanner.startDate}
                        status={parseStatus(errors, name)}
                        statusMessage={parseStatusMessage(errors, name)}
                        onChange={(date) => datePickerChange(date, name)}
                      />)}
                  />
                  <Controller
                    name={controlerName.endDate}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvDatePicker
                        id={"datePicker-second"}
                        disabled={!bannerActivate}
                        label={t("End")}
                        variant="label"
                        endValue={updatedBanner.endDate}
                        className={classes.datePickerStyle}
                        status={parseStatus(errors, name)}
                        statusMessage={parseStatusMessage(errors, name)}
                        value={updatedBanner.endDate}
                        onChange={(date) => datePickerChange(date, name)}
                      />)}
                  />
                </div>
                <div style={{ display: "flex" }}>
                  <Controller
                    name={controlerName.startTime}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvTimePicker
                        id={"timePicker-first"}
                        value={updatedBanner?.startTime}
                        disabled={!bannerActivate}
                        onChange={(time) => handleTimeChange(time, name)}
                        status={parseStatus(errors, name)}
                        statusMessage={parseStatusMessage(errors, name)}
                        className={`${classes.timePickerStyle} ${classes.startDateTimeStyle}`}
                        timeFormat={"24"}
                      />)}
                  />
                  <Controller
                    name={controlerName.endTime}
                    control={control}
                    render={({ field: { name } }) => (
                      <HvTimePicker
                        id={"timePicker-second"}
                        value={updatedBanner?.endTime}
                        onChange={(time) => handleTimeChange(time, name)}
                        disabled={!bannerActivate}
                        status={parseStatus(errors, name)}
                        statusMessage={parseStatusMessage(errors, name)}
                        className={classes.timePickerStyle}
                        timeFormat={"24"}
                      />)}
                  />
                </div>
              </div>
              <div className={classes.previewStyle}>
                <HvTypography id={"preview"} variant="label">{t("Preview")}</HvTypography>
                <div className={classes.bannerContentStyle}>
                  {!bannerActivate ? <HvTypography id={"notActivated"} className={classes.notActivate}>{t("BannerNotActivated")}</HvTypography> :
                    <HvBannerContent
                      id={"bannerContent"}
                      classes={{ root: classes.variantTestStyle }}
                      customIcon={updatedBanner.type === DEFAULT ? <Info /> : ""}
                      showIcon
                      content={bannerText}
                      variant={updatedBanner.type}
                    />}
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default React.memo(BannerDashboardPage);
