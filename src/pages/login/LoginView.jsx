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

const useStyles = makeStyles((theme) => ({
  containerStyle: {
    width: "100%",
    height: "100vh",
    overflow: "hidden",
    padding: "0%",
  },
  imageSpecs: {
    width: "100%",
    height: "100vh",
    objectFit: "contain",
    objectPosition: "bottom",
    backgroundColor: theme.hv.palette.base.base3,
  },
  topPadding: { paddingTop: "35%", display: "flex", justifyContent: "center" },
  middlePadding: { padding: "25% 0% 5% 0%" },
  loginButton: { width: "80%", height: "5%" },
  buttonTextStyle: { color: `${theme.hv.palette.atmosphere.atmo1}` },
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
            src={ICONS.LOGINPAGEIMAGE}
            alt={`${t("LandingImage")}`}
            className={pageStyles.imageSpecs}
          />
        </HvGrid>
        <HvGrid item xs={4} sm={4} textAlign="center">
          <HvTypography
            variant="mTitle"
            className={pageStyles.topPadding}
            id="loginWelcome"
          >
            <strong>{t("WelcomeMessage")}</strong>
          </HvTypography>
          <HvTypography
            className={pageStyles.middlePadding}
            variant="xxsTitle"
            id="loginSignIn"
          >
            {t("SignInWith")}
          </HvTypography>
          <HvButton
            className={pageStyles.loginButton}
            category="primary"
            onClick={onLogin}
            id="loginButton"
          >
            <HvTypography className={pageStyles.buttonTextStyle}>
              {t("AzureAD")}
            </HvTypography>
          </HvButton>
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
