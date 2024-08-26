import React from "react";
import { Info } from "@hitachivantara/uikit-react-icons";
import {
  HvHeader,
  HvButton,
  HvBadge,
  HvHeaderActions
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import useAppBar from "./useAppBar";
import ProfilePopup from "../profilePopup/ProfilePopup";
import HitachiLogo from "./component/HitachiLogo";
import ProfilePic from "../profilePic/ProfilePic";
import SnackBarView from "../snackBar/SnackBarView";
import { ICONS } from "@assets/icons/icons";
import ROUTECONSTANT from "@core/routeConstants.js";
import { ERROR_CODE_NO_ACCESS, BANNER_VARIENT_MAP, INFO_TYPE, URL_PROJECT } from "@core/constants"
import BannerContent from "@hitachivantara/uikit-react-core/dist/Banner/BannerContent";

const AppBarView = () => {
  const {
    anchorEl,
    onHome,
    onProfile,
    setAnchorEl,
    userInfo,
    redirectToLogout,
    updatedBannerDetails
  } = useAppBar();
  const useStyles = makeStyles((theme) => ({
    appBorder: {
      borderTop: "none",
      "& .HvHeader-header": {
        padding: "0px 10px",
      },
    },
    noBoxShadow: {
      boxShadow: "none",
    },
    gridStarIcon: {
      padding: "0px",
      "&:hover": {
        background: "none",
      },
    },
    disabledStudy: {
      opacity: "0.4",
    },
    avatarIcon: {
      opacity: 1,
      pointerEvents: 1,
    },
    avatarTextStyles: {
      color: theme.hv.palette.base.base1,
      fontSize: "9px",
    },
    projectNameText: {
      fontSize: "12px",
      lineHeight: "18px",
      fontWeight: "600",
      color: theme.hv.palette.accent.acce2,
      padding: 6,
    },
    projectDetails: {
      display: "flex",
      flexDirection: "row",
      gap: 0,
      background: theme.hv.palette.accent.acce5,
      marginLeft: "20px",
      padding: "0 10px",
    },
    homeWrapper: {
      width: "42px",
      height: "32px",
    },
    homeWrapperBackground: {
      background: theme.hv.palette.accent.acce5,
      marginLeft: '4px',
      "&:hover": {
        background: theme.hv.palette.accent.acce5,
      },
    },
    homeIconsHover: {
      "&:hover": {
        background: theme.hv.palette.atmosphere.atmos,
      },
    },
    variantTestStyle: {
      "& .HvTypography-normalText": {
        lineHeight: "21px !important"
      }
    },
    BannerContentStyle: {
      display: "flex",
      float: "left",
      width: "100%",
      "& .HvBannerContent-baseVariant": {
        height: "48px !important"
      },
      "& .HvActionContainer-actionContainer": {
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
    },
    templateImg:{
      cursor:"pointer"
    }
  }));
  const classes = useStyles();

  const homePage = window.location.pathname === URL_PROJECT;
  return (
    <>
      {homePage && updatedBannerDetails?.is_active && <div className={classes.BannerContentStyle}>
        <BannerContent
          classes={{ root: classes.variantTestStyle }}
          customIcon={updatedBannerDetails?.banner_type === INFO_TYPE ? <Info /> : ""}
          showIcon
          content={updatedBannerDetails?.banner_text}
          variant={BANNER_VARIENT_MAP[updatedBannerDetails?.banner_type] || updatedBannerDetails?.banner_type.toLowerCase()}
        />
      </div>}
      <HvHeader
        position="fixed"
        className={classes.appBorder}
        classes={{
          header: classes.noBoxShadow,
        }}
      >
        <HvButton
          id="gridStarLogoBtn"
          category="ghost"
          className={classes.gridStarIcon}
          disabled={window.location.pathname === ERROR_CODE_NO_ACCESS}
        >
          <HvBadge icon={<HitachiLogo />} onClick={window.location.pathname !== ERROR_CODE_NO_ACCESS ? onHome : null} />
        </HvButton>
        <HvHeaderActions>
          <a
            href={`/${ROUTECONSTANT.TEMPLATEPAGE}`}
            className={classes.templateImgLink} // Adjust the CSS to make it look like an image button if needed
            aria-label="Navigate to template page"
            id= "template-management-btn"
          >
            <img
              alt=""
              src={ICONS.TEMPLATEIMAGE}
              className={classes.templateImg}
            />
          </a>
          <HvButton icon overrideIconColors={false} onClick={onProfile} id= "appHeaderUserBtn">
            <ProfilePic value={userInfo?.value} size={"64x64"}></ProfilePic>
          </HvButton>
        </HvHeaderActions>
        <SnackBarView />
      </HvHeader>
      <ProfilePopup
        id= "appHeaderProfilePopup"
        onLogout={redirectToLogout}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        userInfo={userInfo}
      />
    </>
  );
};


export default React.memo(AppBarView);