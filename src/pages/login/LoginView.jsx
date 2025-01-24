import React from "react";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvTypography,
  theme
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { LogIn } from "@hitachivantara/uikit-react-icons";
import { css } from "@emotion/css";

import { ICONS } from "@assets/icons/icons";
import useLogin from "./useLogin";

const styles = {
  containerStyle: css({
    width: "100%",
    height: "100vh",
    overflow: "hidden",
    padding: "0% !important",
    "& .css-aoy8jw-MuiContainer-root": {
      maxWidth: "none",
    },
  }),
  hitachiNextLogo: css({
    paddingTop: "40%",
  }),
  imageSpecs: css({
    width: "100%",
    height: "100vh",
    objectFit: "contain",
    objectPosition: "center",
    paddingTop: '40px'
  }),
  middlePadding: css({ padding: "15% 0% 5% 0%" }),
  loginButton: css({ height: "5%", padding: "5px 20px 5px 20px" }),
  buttonTextStyle: css({ color: `${theme.colors.atmo1}` }),
  welcomeContaner: css({
    backgroundColor: theme.colors.atmo1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  buttonIcon: css({
    "& .HvIconBase-root svg": {
      margin: "8px 0px 0px 3px",
    },
  }),
  newUser: css({
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '21px',
    color: theme.colors.secondary,
    margin: '20px 0 0 0px',
    display:'flex',
    alignItems:'center'
  }),
  linkText: css({
    paddingLeft: '5px',
    cursor:'pointer',
    color: theme.colors.primary,
    fontSize: '12px',
    lineHeight: '18px',
    fontWeight: 600
  }),
  hitachiNextLogoContainer: css({
    display: "flex",
    justifyContent:"center"
  }) , 
  welcomeContent : css({
    display:"flex" ,
    flexDirection : "column" , 
    justifyContent : "center" ,
    alignItems : "center" ,
  }) ,
  titleStyle: css({ 
    padding: "20px 0px 10px 0px" ,
    letterSpacing:"0.36px" ,
    lineHeight : "48px" , 
    fontWeight  :"400" ,
  }
  ),
  imageStyle : css({
     width :"100%" ,
  }),
  pictureStyle : css({
    width:"75%"  
  }),
};

function LoginView() {
  const { onLogin, getAccess } = useLogin();
  const { t } = useTranslation();
  const pageStyles = styles;

  return (
    <HvContainer className={pageStyles.containerStyle}>
      <HvGrid container>
        <HvGrid item xs={4} sm={8}>
          <img
            src={ICONS.LOGINIMAGE}
            alt={`${t("AuthScreen.LandingImage")}`}
            className={pageStyles.imageSpecs}
          />
        </HvGrid>
        <HvGrid
          item
          xs={4}
          sm={4}
          textAlign="center"
          className={pageStyles.welcomeContaner}
        >
          <div className={pageStyles.welcomeContent} >
             {/* The <picture> tag is used to define multiple image source for responsice design.
              The <source> tag specifies the path to the icon.  
              The fallback <img> tag ensure a default icon is displayed */}
            <picture className={pageStyles.pictureStyle} >
                <source srcSet={ICONS[`WELCOME${import.meta.env.REACT_APP_ENV_NAME.toUpperCase()}`]} />
                <img className={pageStyles.imageStyle} src={ICONS.WELCOME} alt=""/>
            </picture>
    
             <HvTypography
              className={pageStyles.titleStyle}
              variant="title1"
              id="loginLabel"
            >
             {t("AuthScreen.LogoLabel")}
            </HvTypography>
            <HvTypography
              className={pageStyles.middlePadding}
              variant="xxsTitle"
              id="loginSignIn"
            >
              {t("AuthScreen.SignInWith")}
            </HvTypography>
            <HvGrid>
              <HvButton
                className={pageStyles.loginButton}
                variant="primary"
                onClick={onLogin}
                id="loginButton"
              >
                <div className={pageStyles.buttonIcon}>
                  <LogIn color={"atmo1"} />
                </div>
                <HvTypography
                  variant="xxsTitle"
                  className={pageStyles.buttonTextStyle}
                >
                  {t("AuthScreen.SignIn")}
                </HvTypography>
              </HvButton>
            </HvGrid>
            <div className={pageStyles.newUser}>
                {t("AuthScreen.NewUser")}
                <HvTypography className={pageStyles.linkText} variant="highlight" onClick={getAccess}>{t("AuthScreen.GetAccessLink")}</HvTypography>
            </div>
            <div className={pageStyles.hitachiNextLogoContainer}>
              <img
                src={ICONS.HITACHINEXT}
                className={pageStyles.hitachiNextLogo}
                alt=""
              />
            </div>
          </div>
        </HvGrid>
      </HvGrid>
    </HvContainer>
  );
}

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param
 **/

LoginView.propTypes = {};


export default React.memo(LoginView);
