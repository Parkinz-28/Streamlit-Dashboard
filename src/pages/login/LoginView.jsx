import React, { Fragment } from "react";
import { makeStyles } from "@mui/styles";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvTypography,
  HvPanel,
} from "@hitachivantara/uikit-react-core";
import { ICONS } from "../../assets/icons/icons";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import useLogin from "./useLogin";
import { LogIn } from "@hitachivantara/uikit-react-icons";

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
}));

function LoginView() {
  const { onLogin } = useLogin();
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
            <img src={ICONS.WELCOMICON} />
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
            <img
              src={ICONS.HITACHINEXT}
              className={pageStyles.hitachiNextLogo}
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

export default LoginView;
