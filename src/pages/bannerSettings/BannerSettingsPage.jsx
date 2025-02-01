import React from "react";
import {
  HvInput,
  HvButton,
  HvDropdown,
  HvDatePicker,
  HvTimePicker,
  HvLoading,
  HvTypography,
  HvSwitch,
  HvBannerContent,
  theme
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import useBannerSettings from "./useBannerSettings";
import { Info } from "@hitachivantara/uikit-react-icons";
import { parseStatus, parseStatusMessage } from "@pages/Utilities/banner.utils";
import { DEFAULT } from "@core/constants";
import { css } from "@emotion/css";
import useConfirmationService from "@core/utilities/useConfirmationService";

const BannerSettingsPage = (props) => {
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
    blocker,
    handleSaveConfirmation, 
    handleDiscardConfirmation
  } = useBannerSettings(props);

  const { t } = useTranslation();

  const bannerActivate = updatedBanner?.bannerActivate === true;
  const bannerText = updatedBanner?.bannerText || "";
  const styles = {
    bannerWindow: css({
      padding: "4px 16px",
      maxHeight: "100%",
    }),
    headerBarContent: css({
      padding: "0px 20px",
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
    }),
    tabTitle: css({
      fontSize: "20px",
    })
  };
  const classes = styles;

  const { displaySaveConfirmation } = useConfirmationService();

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
          <div id={"header-bar"} className={classes.headerBarContent}>
            <HvTypography 
              id={"active-banner"} 
              variant="3xlTitle"
              className={classes.tabTitle}
            >
              {t("Banner")}
            </HvTypography> 
            <HvButton
              id={"Submit"}
              type="submit"
              onClick={updatedBanner?.bannerActivate === false && onSubmit}
              variant="primary"
            >
              {t("Buttons.Save")}
            </HvButton>
          </div>  
            <div id="studies-text" className={classes.bannerWindow}>
              <div className={classes.switchStyle}>
                <HvSwitch
                  id={"active-switchToggel"}
                  checked={bannerActivate}
                  onChange={handleSwitch}
                />
                <HvTypography id={"active-banner"}>{t("BannerSettings.ActivateBanner")}</HvTypography>
              </div>
              <Controller
                name={controlerName.inputName}
                control={control}
                render={({ field: { name } }) => (
                  <HvInput
                    id={"banner-Text"}
                    name={name}
                    disabled={!bannerActivate}
                    label={t("BannerSettings.BannerText")}
                    disableClear
                    inputProps={{ autoComplete: "off" }}
                    className={classes.inputDefaultStyle}
                    placeholder={t("Placeholders.DescriptionAreaPlaceHolder")}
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
                  label={t("BannerSettings.Type")}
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
                        label={t("BannerSettings.Start")}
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
                        label={t("BannerSettings.End")}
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
                <HvTypography id={"preview"} variant="label">{t("BannerSettings.Preview")}</HvTypography>
                <div className={classes.bannerContentStyle}>
                  {!bannerActivate ? <HvTypography id={"notActivated"} className={classes.notActivate}>{t("BannerSettings.BannerNotActivated")}</HvTypography> :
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
          {blocker.state === "blocked" ? (
            displaySaveConfirmation({ message: "StandardizeConfirmationPopup", onSubmitCallBackFn: handleDiscardConfirmation , onSaveCallBackFn: handleSaveConfirmation,
            onCloseCallBackFn: () => { blocker.reset()}})
      ) : null}
        </div>
      )}
    </>
  );
};

export default React.memo(BannerSettingsPage);
