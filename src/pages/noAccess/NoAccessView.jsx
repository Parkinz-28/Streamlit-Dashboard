import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { useIsAuthenticated } from "@azure/msal-react";
import useNoAccess from "./useNoAccess";

import {
  HvButton,
  HvContainer,
  HvGrid,
  HvTypography,
  theme,
} from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";

const styles = {
  imageSpecs: css({
    width: "100%",
    objectFit: "contain",
    objectPosition: "center",
  }),
  containerStyle: css({
    "@media (min-width: 400px)":{
      width: "1100px",
      overflow: "auto",
      height: "100%",
    },
    "@media (min-width: 900px)":{
      width: "1290px",
      overflow: "auto",
      height: "100%",
    },
    "@media (min-width: 1200px)":{
      width: "100%",
      height: "92vh",
    },
    overflow: "hidden",
    padding: "0%",
    marginTop: '0px !important',
    "& .css-aoy8jw-MuiContainer-root": {
      maxWidth: "none",
    },
  }),
  gridStyle: css({
    width: "-webkit-fill-available",
    height: "100%",
    padding: "0%",
    marginTop: '0px !important',
    "& .css-aoy8jw-MuiContainer-root": {
      maxWidth: "none",
    },
  }),
  erroMsgStyle: css({
    display: 'grid',
    placeItems: 'center',
    fontSize: '20px',
    lineHeight: '30px',
    color: theme.colors.secondary_60,
    paddingTop: 20,
    "@media (min-width: 1920px)":{
      paddingTop: 20
      },
  }),
  accesStyle: css({
    display: 'grid',
    placeItems: 'center',
    fontSize: '42px',
    lineHeight: '63px',
    fontWeight: 600,
    color: theme.colors.secondary_60,
    paddingTop: 20,
    "@media (min-width: 1920px)":{
      paddingTop: 20
      },
  }),
  mainContaner: css({
    paddingTop: '0px !important',
    display: 'grid',
    placeItems: 'center'
  }),
  banStyle: css({
    height: 615,
    filter: "grayscale(1)"
  }),
  accessButton: css({
    paddingTop: 20,
    display: 'grid',
    placeItems: 'center',
    "@media (min-width: 1920px)":{
      paddingTop: 20
      },
  }),
  frameGridStyle: css({
    display: 'grid',
    placeItems: 'center'
  }),
  rameGridLogo:css({
    paddingLeft: '85px',
    "@media (min-width: 1920px)":{
      paddingLeft: '65px',
       paddingTop: '10px',
     },
  }),
  banContanerStyle:css({
    paddingBottom: 90,
    paddingLeft:50,
  }),
  RequestBtn:css({
    padding: "7px 16px"
  }),
  shapeBanStyle:css({
    display: 'grid',
    placeItems: 'center',
  "@media (min-width: 1920px)":{
    width: "55vh",
    paddingTop: '31%',
    },
  })
};

function NoAccessView() {
  const { handleLogoutApp, onHome } = useNoAccess();
  const style = styles;
  const { t } = useTranslation();
  const isAuthenticated = useIsAuthenticated();

  return (
    !window.pageIsSigningOut && ( // This is work around solution to hide 404 page during sign out due to match with * route
      <HvContainer className={style.containerStyle} classes={{root: style.container}}>
        <HvGrid container classes={{root: style.gridStyle}}>
          <HvGrid xs={2} sm={2} className={style.imageSpecs}></HvGrid>
          <HvGrid item xs={4} sm={4} classes={{root: style.mainContaner}}>
         <div id="fontPageMain" className={style.banStyle}>
         <img
              id="frontPage"
              src={ICONS.FRONTPAGE}
              className={style.imageSpecs}
              alt=""
            />
           <div id="frameGridMain" className={style.frameGridStyle}>
           <img
                id="frameGrid"
                src={ICONS.FRAMEGRIDLOGO}
                className={style.rameGridLogo}
                alt=""
                />
           </div>
         </div>
          </HvGrid>
          <HvGrid item xs={4} sm={4} classes={{root: style.mainContaner}}>
          <div id="banContaner" className={style.banContanerStyle}>
              <img
                id="logoBan"
                src={ICONS.SHAPEBAN}
                className={style.shapeBanStyle}
                alt=""
              />
              <HvTypography id="ERROR401" className={style.erroMsgStyle}>
                {t('AuthScreen.ERROR401')}
              </HvTypography>
              <HvTypography id="AccessDeniedText" className={style.accesStyle}>
                {t('AuthScreen.AccessDeniedText')}
              </HvTypography>
              <div id="RequestAccessMain" className={style.accessButton}>
                <HvButton id="RequestBtn" className={style.RequestBtn} onClick={onHome}>
                  <span id="RequestAccess">{t("AuthScreen.RequestAccess")}</span>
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


export default React.memo(NoAccessView);
