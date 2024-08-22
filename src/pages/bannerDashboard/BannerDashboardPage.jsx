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
} from "@hitachivantara/uikit-react-core";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import Breadcrumbs from '@mui/material/Breadcrumbs';
import useBannerDashboard from "./useBannerDashboard";
import { Info, Forwards } from "@hitachivantara/uikit-react-icons";
import BannerContent from "@hitachivantara/uikit-react-core/dist/Banner/BannerContent";
import ConfimationDialogView from "@components/confirmationDialog/ConfimationDialogView";
import { parseStatus, parseStatusMessage } from "@pages/Utilities/banner.utils";
import { DEFAULT } from "@core/constants";

const BannerDashboardPage = (props) => {
  const {
    control,
    handleTypeChange,
    handleSubmit,
    onSubmit,
    handleSwitch,
    controlerName,
    bannerTextOnChange,
    openConfirmationDialog,
    onConfirmation,
    closeConfirmation,
    datePickerChange,
    updatedBanner,
    loading,
    updatedTypes,
    handleTimeChange,
    inputBlur,
    errors
  } = useBannerDashboard(props);

  const { t } = useTranslation();

  const bannerActivate = updatedBanner?.bannerActivate === true;
  const bannerText = updatedBanner?.bannerText || "";
  const useStyles = makeStyles((theme) => ({
    bannerWindow: {
      padding: "16px",
      maxHeight: "100%",
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      borderTop: `2px solid ${theme.hv.palette.accent.acce9}`,
    },
    appBorder: {
      borderTop: `2px solid ${theme.hv.palette.atmosphere.atmo2}`,
      boxShadow: `0px 2px 12px rgba(65, 65, 65, 0.12)`,
      height: "64px",
      alignItems: "center",
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      maxWidth: "100%",
      padding: "16px",
      zIndex: 1,
      position: "relative",
    },
    displayBanner: {
      fontSize: "20px",
      fontWeight: 400,
      lineHeight: "30px",
      color: theme.hv.palette.accent.acce1,
      display: "flex",
      alignItems: "center",
    },
    headerBarContent: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      "& .MuiBreadcrumbs-separator": {
        marginLeft: "0px"
      }
    },
    loadingStyle: {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      justifyContent: "center",
      alignItems: "center"
    },
    inputDefaultStyle: {
      maxWidth: "800px",
      minHeight: "56px",
      maxHeight: "64px",
      paddingRight: "16px",
      "& .HvLabel-labelDisabled": {
        color: theme.hv.palette.accent.acce1
      },
      "& .HvBaseInput-inputRootFocused": {
        boxShadow: "none",
      },
      "& .HvBaseInput-inputRoot": {
        height: "32px",
        border: bannerActivate ? `1px solid ${theme.hv.palette.atmosphere.atmo4}` : "unset",
        "&:hover": {
          border: `1px solid ${theme.hv.palette.base.base2}`,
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
         border: `1px solid ${theme.hv.palette.semantic.sema4}`,
          "&:hover": {
            border: `1px solid ${theme.hv.palette.semantic.sema4}`,
          },
        },
      },
      "& .HvWarningText-warningText": {
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvTypography-highlightText": {
        lineHeight: "18px"
      },
      "& .HvBaseInput-inputRoot:hover": {
        border: bannerActivate ? "": "unset !important"
      }
    },
    typeStyle: {
      "& .HvBaseDropdown-header": {
        width: "200px"
      },
      "& .HvTypography-highlightText": {
        lineHeight: "18px"
      },
      "& .HvBaseDropdown-selection": {
        width: "148px"
      },
      "& .HvLabel-labelDisabled": {
        color: theme.hv.palette.accent.acce1
      },
    },
    timeStyle: {
      paddingTop: "16px",
      maxWidth: "800px",
    },
    startDateContaner: {
      display: "flex",
      maxHeight: "125px",
      "& .HvDatePicker-dropdown": {
        paddingBottom: "8px",
      }
    },
    bannerContentStyle: {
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
      "& HvBannerContent-message": {
        padding: "8px"
      }
    },
    switchStyle: {
      display: "flex",
      paddingBottom: "16px",
      width: "135px",
      "& .HvTypography-normalText": {
        padding: "7px 0px 7px 10px",
        lineHeight: "18px"
      }
    },
    datePickerStyle: {
      width: "392px",
      "& .HvTypography-normalText": {
        color: bannerActivate ? theme.hv.palette.accent.acce1 : theme.hv.palette.atmosphere.atmo8,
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
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvTypography-highlightText": {
        lineHeight: "18px"
      },
      "& .HvLabel-labelDisabled": {
        color: theme.hv.palette.accent.acce1
      },
    },
    startDateTimeStyle: {
      paddingRight: "8px",
    },
    timePickerStyle: {
      width: "392px",
      "& .HvBaseDropdown-panel": {
        width: "174px",
      },
      "& .HvBaseDropdown-container": {
        paddingLeft: "55%"
      },
      "& .HvTypography-placeholderText": {
        color: bannerActivate ? theme.hv.palette.accent.acce1 : '',
        lineHeight: "18px",
      },
      "& .HvBaseDropdown-inputExtensionOpen": {
        width: "0px !important"
      },
      "& .HvWarningText-warningText": {
        color: theme.hv.palette.accent.acce3,
      },
      "& .HvTimePicker-formElementRoot": {
        width: "392px !important"
      },
      "& .HvTypography-highlightText": {
        lineHeight: "18px"
      },
      "& .HvLabel-labelDisabled": {
        color: theme.hv.palette.accent.acce1
      },
    },
    typeStyleRoot: {
      paddingTop: "16px",
      width: "200px"
    },
    previewStyle: {
      paddingTop: "16px",
      width: "49px",
      lineHeight: "18px !important"
    },
    notActivate: {
      color: !bannerActivate ? theme.hv.palette.atmosphere.atmo5 : "",
    },
    variantTestStyle: {
      "& .HvTypography-normalText": {
        lineHeight: "21px !important"
      }
    },
    bannerContainer: {
      paddingTop: "1px"
    }
  }));
  const classes = useStyles();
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
                <Breadcrumbs separator={<Forwards />} fontSize="small" aria-label="breadcrumb" id="breadcrumbs-forward">
                  <div>
                    <HvTypography
                      className={classes.displayBanner}
                      variant="highlight"
                      id={"banner-settings"}
                    >
                      {t("BannerSettings")}
                    </HvTypography>
                  </div>
                </Breadcrumbs>
                <div>
                  <HvButton
                    id={"Submit"}
                    type="submit"
                    onClick={updatedBanner?.bannerActivate === false && onSubmit}
                    category="primary"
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
                        disablePortal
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
                        variant="highlightText"
                        disablePortal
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
              <div>
                <HvTypography id={"preview"} variant="highlightText" className={classes.previewStyle}>{t("Preview")}</HvTypography>
                <div className={classes.bannerContentStyle}>
                  {!bannerActivate ? <HvTypography id={"notActivated"} className={classes.notActivate}>{t("BannerNotActivated")}</HvTypography> :
                    <BannerContent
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
      {openConfirmationDialog && <ConfimationDialogView
        titleId={t("Confirmation")}
        messageId={t("OnCancelConfimationMessage")}
        confirmationMsg={openConfirmationDialog}
        onConfirmation={onConfirmation}
        setConfirmationMsg={closeConfirmation}
      />}
    </>
  );
};

export default React.memo(BannerDashboardPage);
