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
  },
  hitachiNextLogo: {
    paddingTop: "24%",
  },
  imageSpecs: {
    width: "100%",
    height: "100vh",
    objectFit: "contain",
    objectPosition: "bottom",
  },
  topPadding: { paddingTop: "35%", display: "flex", justifyContent: "center" },
  middlePadding: { padding: "12% 0% 5% 0%" },
  loginButton: { width: "32%", height: "5%", padding: "5px" },
  buttonTextStyle: { color: `${theme.hv.palette.atmosphere.atmo1}` },
  welcomeContaner: {
    justify: "spaceBetween",
    userSelect: "none",
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
  },
  buttonIcon: {
    "& .HvIconBase-root svg": {
      margin: "8px 0px 0px 5px",
    },
  },
  hvdcLogo: {
    paddingTop: "20px",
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
          <img src={ICONS.WELCOMICON} className={pageStyles.hvdcLogo} />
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
          <img src={ICONS.HITACHINEXT} className={pageStyles.hitachiNextLogo} />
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
