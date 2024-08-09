import React from "react";
import { makeStyles } from "@mui/styles";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { LogIn } from "@hitachivantara/uikit-react-icons";

import { ICONS } from "@assets/icons/icons";
import useLogin from "./useLogin";

const useStyles = makeStyles((theme) => ({
  containerStyle: {
    width: "100%",
    height: "100vh",
    overflow: "hidden",
    padding: "0%",
    "& .css-aoy8jw-MuiContainer-root": {
      maxWidth: "none",
    },
  },
  hitachiNextLogo: {
    paddingTop: "40%",
  },
  imageSpecs: {
    width: "100%",
    height: "100vh",
    objectFit: "contain",
    objectPosition: "center",
    paddingTop: '40px'
  },
  middlePadding: { padding: "17% 0% 5% 0%" },
  loginButton: { height: "5%", padding: "5px 20px 5px 20px" },
  buttonTextStyle: { color: `${theme.hv.palette.atmosphere.atmo1}` },
  welcomeContaner: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonIcon: {
    "& .HvIconBase-root svg": {
      margin: "8px 0px 0px 3px",
    },
  },
  newUser: {
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '21px',
    color: theme.hv.palette.accent.acce1,
    margin: '20px 0 0 30px',
    display:'flex',
    alignItems:'center'
  },
  linkText: {
    paddingLeft: '5px',
    cursor:'pointer',
    color: theme.hv.palette.accent.acce2,
    fontSize: '12px',
    lineHeight: '18px',
    fontWeight: 600
  }
}));

function LoginView() {
  const { onLogin, getAccess } = useLogin();
  const { t } = useTranslation();
  const pageStyles = useStyles();

  return (
    <HvContainer className={pageStyles.containerStyle}>
      <HvGrid container>
        <HvGrid item xs={4} sm={8}>
          <img
            src={ICONS.LOGINIMAGE}
            alt={`${t("LandingImage")}`}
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
          <div>
            <img alt="" src={ICONS.WELCOMICON} />
            <HvTypography
              className={pageStyles.middlePadding}
              variant="xxsTitle"
              id="loginSignIn"
            >
              {t("SignInWith")}
            </HvTypography>
            <HvGrid>
              <HvButton
                className={pageStyles.loginButton}
                category="primary"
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
                  {t("SignIn")}
                </HvTypography>
              </HvButton>
            </HvGrid>
            <div className={pageStyles.newUser}>
                {t("NewUser")}
                <HvTypography className={pageStyles.linkText} variant="highlight" onClick={getAccess}>{t("GetAccessLink")}</HvTypography>
            </div>
            <img
              src={ICONS.HITACHINEXT}
              className={pageStyles.hitachiNextLogo}
              alt=""
            />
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

LoginView.defaultProps = {};

export default React.memo(LoginView);
