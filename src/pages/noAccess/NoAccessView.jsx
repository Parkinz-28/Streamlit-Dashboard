import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { ICONS } from "../../assets/icons/icons";
import { useIsAuthenticated } from "@azure/msal-react";
import useNoAccess from "./useNoAccess";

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
  clickHere: {
    cursor: "pointer",
    color: theme.hv.palette.viz.categorical.cviz1,
  },
  contactSupportText: {
    fontSize: "12px",
    lineHeight: "18px",
    fontWeight: "600",
    color: theme.hv.palette.base.base2,
  }
}));

function NoAccessView() {
  const { handleLogoutApp } = useNoAccess();
  const style = useStyles();
  const { t } = useTranslation();
  const isAuthenticated = useIsAuthenticated();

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
            <img src={ICONS.NOACCESS} alt="" />
          </HvGrid>
          <HvGrid item className={style.notFoundContent}>
            <HvTypography id="error401" variant="xlTitle">
              {t("ERROR401")}
            </HvTypography>
            <HvTypography
              id="accessDenied"
              className={style.notFoundContentInner}
              variant="sTitle"
            >
              {t("ACCESSDENIED")}{" "}     
            </HvTypography>
            <HvTypography className={style.contactSupportText}>
              <span id="accessDenied"> {t("ACCESSDENIEDERROR")}</span>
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

NoAccessView.propTypes = {};

NoAccessView.defaultProps = {};

export default NoAccessView;
