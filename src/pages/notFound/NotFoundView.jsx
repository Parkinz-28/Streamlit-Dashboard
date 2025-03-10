import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { useIsAuthenticated } from "@azure/msal-react";

import {
  HvContainer,
  HvGrid,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { css } from "@emotion/css";

const styles = {
  wrapper: css({
    height: "calc(50vh - 22px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
  }),
  gridStarLogo: css({
    marginLeft: "210px",
  }),
  notFoundWrapper: css({
    height: "calc(50vh - 22px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    paddingTop: "20px",
  }),
  notFoundContent: css({
    width: "375px",
    marginLeft: "20px",
  }),
  notFoundContentInner: css({
    width: "325px",
  }),
  mainText: css({
    margin: "10px 0 15px 20px",
    fontSize: "60px",
  }),
};

function NotFoundView() {
  const style = styles;
  const { t } = useTranslation();
  const isAuthenticated = useIsAuthenticated();
  useEffect(() => {
    document.title = t("AuthScreen.404PAGENOTFOUND");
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
            {t("AuthScreen.LogoLabel")}
          </HvTypography>
        </HvGrid>
        <HvGrid container spacing={2} item className={style.notFoundWrapper}>
          <HvGrid item>
            <img src={ICONS.NORESULT} alt="" />
          </HvGrid>
          <HvGrid item className={style.notFoundContent}>
            <HvTypography id="error404" variant="title1">
              {t("AuthScreen.ERROR404")}
            </HvTypography>
            <HvTypography
              id="errorText"
              className={style.notFoundContentInner}
              variant="sTitle"
            >
              {t("AuthScreen.ERRORTEXT")}{" "}
              {!isAuthenticated ? (
                <span id="clickHere">
                  {t("AuthScreen.ClickHereLabel")} <a href="/">{t("AuthScreen.LoginLabel")}</a>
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


export default React.memo(NotFoundView);
