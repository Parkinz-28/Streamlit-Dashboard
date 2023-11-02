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
    height: "100vh",
    objectFit: "contain",
    objectPosition: "center",
  },
  containerStyle: {
    width: "100%",
    height: "92vh",
    overflow: "hidden",
    padding: "0%",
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
  groupStyle: {
    paddingTop: '0px !important'
  },
  banContaner: {
    paddingTop: '0px !important',
    display: 'grid',
    placeItems: 'center'
  },
  banStyle: {
    height: 615
  },
  accessButton: {
    display: 'grid',
    placeItems: 'center'
  },
  containerStyle: {
    marginTop: '0px'
  }
}));

function NoAccessView() {
  const { handleLogoutApp, onHome } = useNoAccess();
  const style = useStyles();
  const { t } = useTranslation();
  const isAuthenticated = useIsAuthenticated();

  return (
    !window.pageIsSigningOut && ( // This is work around solution to hide 404 page during sign out due to match with * route
      <HvContainer className={style.containerStyle}>
        <HvGrid container classes={{root: style.containerStyle}}>
          <HvGrid xs={2} sm={2} className={style.imageSpecs}></HvGrid>
          <HvGrid item xs={4} sm={4} classes={{root: style.groupStyle}}>
            <img
              id="logo"
              src={ICONS.GROUPIMG}
              className={style.imageSpecs}
            />
          </HvGrid>
          <HvGrid item xs={4} sm={4} classes={{root: style.banContaner}}>
            <div className={style.banStyle}>
              <img
                id="logo"
                src={ICONS.BAN}
              />
              <HvTypography className={style.erroMsgStyle}>
                {'Error 401'}
              </HvTypography>
              <HvTypography className={style.accesStyle}>
                {'Access Denied'}
              </HvTypography>
              <div className={style.accessButton}>
                <HvButton onClick={onHome}>
                  <span>{"Request Access"}</span>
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
