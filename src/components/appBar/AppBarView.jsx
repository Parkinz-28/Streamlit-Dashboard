import React from "react";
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
import { ERROR_CODE_NO_ACCESS } from "@core/constants"
import { ICONS } from "@assets/icons/icons";
import { useNavigate } from "react-router-dom";
import ROUTECONSTANT from "@core/routeConstants.js";

const AppBarView = () => {
  const {
    anchorEl,
    onHome,
    onProfile,
    setAnchorEl,
    userInfo,
    redirectToLogout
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
  }));
  const classes = useStyles();

  const Navigate = useNavigate();

  return (
    <>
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
          <img
            onClick={() =>Navigate(`/${ROUTECONSTANT.TEMPLATEPAGE}`)}
            alt=""
            src={ICONS.TEMPLATEIMAGE}
          />
          <HvButton icon overrideIconColors={false} onClick={onProfile}>
            <ProfilePic value={userInfo?.value} size={"64x64"}></ProfilePic>
          </HvButton>
        </HvHeaderActions>
        <SnackBarView />
      </HvHeader>
      <ProfilePopup
        onLogout={redirectToLogout}
        anchorEl={anchorEl}
        setAnchorEl={setAnchorEl}
        userInfo={userInfo}
      />
    </>
  );
};


export default React.memo(AppBarView);