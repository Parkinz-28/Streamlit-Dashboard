import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "assets/icons/icons";
import { useIsAuthenticated } from "@azure/msal-react";
import useNoAccess from "./useNoAccess";

import {
  HvButton,
  HvContainer,
  HvGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
  imageSpecs: {
    width: "100%",
    objectFit: "contain",
    objectPosition: "center",
  },
  containerStyle: {
    width: "100%",
    height: "92vh",
    overflow: "hidden",
    padding: "0%",
    marginTop: '0px !important',
    "& .css-aoy8jw-MuiContainer-root": {
      maxWidth: "none",
    },
  },
  erroMsgStyle: {
    display: 'grid',
    placeItems: 'center',
    fontSize: '20px',
    lineHeight: '30px',
    color: theme.hv.palette.atmosphere.atmo8,
  },
  accesStyle: {
    display: 'grid',
    placeItems: 'center',
    fontSize: '42px',
    lineHeight: '63px',
    fontWeight: 600,
    color: theme.hv.palette.atmosphere.atmo8
  },
  mainContaner: {
    paddingTop: '0px !important',
    display: 'grid',
    placeItems: 'center'
  },
  banStyle: {
    height: 615
  },
  accessButton: {
    paddingTop: 20,
    display: 'grid',
    placeItems: 'center'
  },
  frameGridStyle: {
    display: 'grid',
    placeItems: 'center'
  },
  rameGridLogo:{
    paddingLeft: '85px'
  },
  banContanerStyle:{
    paddingBottom: 30,
    paddingLeft:50,
  },
  RequestBtn:{
    padding: "7px 16px"
  }
}));

function NoAccessView() {
  const { handleLogoutApp, onHome } = useNoAccess();
  const style = useStyles();
  const { t } = useTranslation();
  const isAuthenticated = useIsAuthenticated();

  return (
    !window.pageIsSigningOut && ( // This is work around solution to hide 404 page during sign out due to match with * route
      <HvContainer className={style.containerStyle} classes={{root: style.container}}>
        <HvGrid container classes={{root: style.containerStyle}}>
          <HvGrid xs={2} sm={2} className={style.imageSpecs}></HvGrid>
          <HvGrid item xs={4} sm={4} classes={{root: style.mainContaner}}>
         <div id="fontPageMain" className={style.banStyle}>
         <img
              id="frontPage"
              src={ICONS.FRONTPAGE}
              className={style.imageSpecs}
            />
           <div id="frameGridMain" className={style.frameGridStyle}>
           <img
                id="frameGrid"
                src={ICONS.FRAMEGRIDLOGO}
                className={style.rameGridLogo}
                />
           </div>
         </div>
          </HvGrid>
          <HvGrid item xs={4} sm={4} classes={{root: style.mainContaner}}>
          <div id="banContaner" className={style.banContanerStyle}>
              <img
                id="logoBan"
                src={ICONS.BAN}
              />
              <HvTypography id="ERROR401" className={style.erroMsgStyle}>
                {t('ERROR401')}
              </HvTypography>
              <HvTypography id="AccessDeniedText" className={style.accesStyle}>
                {t('AccessDeniedText')}
              </HvTypography>
              <div id="RequestAccessMain" className={style.accessButton}>
                <HvButton id="RequestBtn" className={style.RequestBtn} onClick={onHome}>
                  <span id="RequestAccess">{t("RequestAccess")}</span>
                </HvButton>
              </div>
            </div>
          </HvGrid>
          <HvGrid xs={2} sm={2} className={style.imageSpecs}></HvGrid>
        </HvGrid>
      </HvContainer>
    )
  );
}

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param
 **/

NoAccessView.propTypes = {};

NoAccessView.defaultProps = {};

export default NoAccessView;
