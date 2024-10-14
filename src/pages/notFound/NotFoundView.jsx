import React, { useEffect } from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { useIsAuthenticated } from "@azure/msal-react";

import {
  HvContainer,
  HvGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
  wrapper: {
    height: "calc(50vh - 22px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
  },
  gridStarLogo: {
    marginLeft: "210px",
  },
  notFoundWrapper: {
    height: "calc(50vh - 22px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingTop: "20px",
  },
  notFoundContent: {
    width: "375px",
    marginLeft: "20px",
  },
  notFoundContentInner: {
    width: "325px",
  },
  mainText: {
    margin: "10px 0 15px 20px",
    fontSize: "60px",
  },
}));

function NotFoundView() {
  const style = useStyles();
  const { t } = useTranslation();
  const isAuthenticated = useIsAuthenticated();
  useEffect(() => {
    document.title = t("404PAGENOTFOUND");
  });
  return (
    !window.pageIsSigningOut && ( // This is work around solution to hide 404 page during sign out due to match with * route
      <HvContainer>
        <HvGrid item className={style.wrapper}>
          <img
            id="logo"
            className={style.gridStarLogo}
            src={ICONS.LOGO}
            alt=""
          />
          <HvTypography
            id="logoLabel"
            variant="5xlTitle"
            className={style.mainText}
          >
            {t("LogoLabel")}
          </HvTypography>
        </HvGrid>
        <HvGrid container spacing={2} item className={style.notFoundWrapper}>
          <HvGrid item>
            <img src={ICONS.NORESULT} alt="" />
          </HvGrid>
          <HvGrid item className={style.notFoundContent}>
            <HvTypography id="error404" variant="xlTitle">
              {t("ERROR404")}
            </HvTypography>
            <HvTypography
              id="errorText"
              className={style.notFoundContentInner}
              variant="sTitle"
            >
              {t("ERRORTEXT")}{" "}
              {!isAuthenticated ? (
                <span id="clickHere">
                  {t("ClickHereLabel")} <a href="/">{t("LoginLabel")}</a>
                </span>
              ) : (
                ""
              )}
            </HvTypography>
          </HvGrid>
        </HvGrid>
      </HvContainer>
    )
  );
}

/**
 * Prop Type and Default props are must for all the components going to be implemented in Gridstar
 * @Param
 **/

NotFoundView.propTypes = {};

NotFoundView.defaultProps = {};

export default React.memo(NotFoundView);
