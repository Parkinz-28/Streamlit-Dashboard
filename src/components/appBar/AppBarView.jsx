import React from "react";
import { Info, Settings, Template } from "@hitachivantara/uikit-react-icons";
import {
  HvHeader,
  HvButton,
  HvBadge,
  HvHeaderActions,
  HvBannerContent,
  HvTooltip,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import useAppBar from "./useAppBar";
import ProfilePopup from "../profilePopup/ProfilePopup";
import HitachiLogo from "./component/HitachiLogo";
import ProfilePic from "../profilePic/ProfilePic";
import SnackBarView from "../snackBar/SnackBarView";
import { ERROR_CODE_NO_ACCESS, BANNER_VARIENT_MAP, INFO_TYPE, URL_PROJECT, ERROR_CODE_NOT_FOUND } from "@core/constants"
import { useTranslation } from "react-i18next";
import { css } from "@emotion/css";

const AppBarView = () => {
  const {
    anchorEl,
    onHome,
    onProfile,
    setAnchorEl,
    userInfo,
    redirectToLogout,
    updatedBannerDetails,
    navigateToTemplate,
    hasAccessPermissionTemplateBtn,
    navigateToBannerDashboard,
    hasAccessPermissionBannerSettingsBtn
  } = useAppBar();
  const styles ={
    appBorder: css({
      borderTop: "none",
      "& .HvHeader-header": {
        padding: "0px 10px",
      },
    }),
    noBoxShadow: css({
      boxShadow: "none",
    }),
    gridStarIcon: css({
      padding: "0px",
      "&:hover": {
        background: "none",
      },
    }),
    disabledStudy: css({
      opacity: "0.4",
    }),
    avatarIcon:css( {
      opacity: 1,
      pointerEvents: 1,
    }),
    avatarTextStyles: css({
      color: theme.colors.base_light,
      fontSize: "9px",
    }),
    projectNameText:css({
      fontSize: "12px",
      lineHeight: "18px",
      fontWeight: "600",
      color: theme.colors.primary,
      padding: 6,
    }),
    projectDetails: css({
      display: "flex",
      flexDirection: "row",
      gap: 0,
      background: theme.colors.primarySubtle,
      marginLeft: "20px",
      padding: "0 10px",
    }),
    homeWrapper: css({
      width: "42px",
      height: "32px",
    }),
    homeWrapperBackground: css({
      background: theme.colors.primarySubtle,
      marginLeft: '4px',
      "&:hover": {
        background: theme.colors.primarySubtle,
      },
    }),
    homeIconsHover: css({
      "&:hover": {
        background: theme.colors.secondary_60,
      },
    }),
    variantTestStyle: css({
      "& .HvTypography-body": {
        lineHeight: "21px !important"
      }
    }),
    BannerContentStyle: css({
      display: "flex",
      float: "left",
      width: "100%",
      "& .HvBannerContent-baseVariant": {
        height: "48px !important"
      },
      "& .HvBannerActionContainer-actionContainer": {
        height: "32px",
        display: "none"
      },
      "& .HvMessageContainer-message": {
        maxWidth: "100%",
        wordBreak: "break-word",
        overflow: "unset",
        padding: "13px 0px"
      },
      "& .HvBannerContent-message": {
        padding: "0px 8px"
      },
      "& .HvBannerContent-outContainer": {
        float: "left"
      },
    }),
    templateButton: css({
      padding: "0px",
      minWidth: "0px",
      "& .HvButton-startIcon": {
        marginLeft: "0px"
      },
    }),
  };
  const classes = styles;
  const { t } = useTranslation();

  const homePage = window.location.pathname === URL_PROJECT;
  return (
    <>
      {homePage && updatedBannerDetails?.is_active && <div className={classes.BannerContentStyle}>
        <HvBannerContent
          classes={{ root: classes.variantTestStyle }}
          customIcon={updatedBannerDetails?.banner_type === INFO_TYPE ? <Info /> : ""}
          showIcon
          content={updatedBannerDetails?.banner_text}
          variant={BANNER_VARIENT_MAP[updatedBannerDetails?.banner_type] || updatedBannerDetails?.banner_type.toLowerCase()}
        />
      </div>}
      <HvHeader
        className={`${classes.appBorder} ${classes.noBoxShadow}`}
        classes={{
          header: classes.noBoxShadow,
        }}
      >
        <HvButton
          id="gridStarLogoBtn"
          variant="secondaryGhost"
          className={classes.gridStarIcon}
          disabled={window.location.pathname === ERROR_CODE_NO_ACCESS}
        >
          <HvBadge icon={<HitachiLogo />} onClick={window.location.pathname !== ERROR_CODE_NO_ACCESS ? onHome : null} />
        </HvButton>
        <HvHeaderActions>
          {!hasAccessPermissionTemplateBtn ||
            window.location.pathname === ERROR_CODE_NO_ACCESS ||
            window.location.pathname === ERROR_CODE_NOT_FOUND ? null :
            (
              <HvTooltip
                title={<HvTypography>{t("TemplateMangement")}</HvTypography>}
              >
                <HvButton
                  onClick={() => navigateToTemplate()}
                  className={classes.templateButton}
                  variant="secondaryGhost"
                  startIcon={<Template />}
                  id="template-management-btn"
                />
              </HvTooltip>
            )}
          {hasAccessPermissionBannerSettingsBtn &&
            <HvTooltip
              title={<HvTypography>{t("Settings")}</HvTypography>}
            >
              <HvButton
                onClick={() => navigateToBannerDashboard()}
                className={classes.templateButton}
                variant="secondaryGhost"
                startIcon={<Settings />}
                id="banner-dashboard-btn"
              />
            </HvTooltip>
          }
          <HvButton icon overrideIconColors={false} onClick={onProfile} id="appHeaderUserBtn">
            <ProfilePic value={userInfo?.value} size={"64x64"}></ProfilePic>
          </HvButton>
        </HvHeaderActions>
        <SnackBarView />
      </HvHeader>
      <ProfilePopup
        id="appHeaderProfilePopup"
        onLogout={redirectToLogout}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        userInfo={userInfo}
      />
    </>
  );
};


export default React.memo(AppBarView);