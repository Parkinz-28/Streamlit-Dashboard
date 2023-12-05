import React from "react";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  HvDialog,
  HvDialogTitle,
  HvDialogContent,
  HvDialogActions,
  HvGrid,
  HvTypography,
  HvButton,
  HvLoading,
} from "@hitachivantara/uikit-react-core";

import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import useCurrentSharing from "./useCurrentSharing";
import { ICONS } from "@assets/icons/icons";

const useStyles = makeStyles((theme) => ({
  dialogStyle: {
    "& .HvDialog-paper": {
      width: "100%",
      maxHeight: "100%",
      minWidth: "70%",
      borderRadius: 4
    },
    "& .HvDialog-closeButton": {
      minWidth: "auto",
      top: 16,
      right: 16,
    }
  },
  parentGridStyle: {
    display: "flex",
  },
  titleStyle: {
    borderBottom: `1px solid${theme.hv.palette.atmosphere.atmo4}`,
    "&.HvDialogTitle-root":{
      padding: 16
    },
   "& .HvTypography-xxsTitle":{
    paddingTop: 4,
    paddingBottom: 4
   }
  },
  contentStyle: {
    height: 401,
    "&.HvDialogContent-root":{
      padding: "0px 16px 0px 16px",
      marginTop: 16
    }
  },
  actionStyle: {
    height: 64,
    "&.HvDialogActions-root": {
      borderTop: `1px solid${theme.hv.palette.atmosphere.atmo4}`,
      padding: 16,
      marginTop: 16,
    },
  },
  actionStyleDisplay: {
    height: 64,
    "&.HvDialogActions-root": {
      borderTop: `1px solid${theme.hv.palette.atmosphere.atmo4}`,
      padding: 16,
    },
  },
  flexContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    width: "100%",
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  flexContainerdiv: {
    display: "flex",
    flexDirection: "row",
  },
  cellContent: {
    display: "flex",
    borderRight: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    fontSize: "13px",
    textAlign: "center",
    alignItems: "center",
    color: theme.hv.palette.accent.secondary_80,
    width: "100%",
    paddingTop: "3px",
    paddingBottom: "3px",
    wordWrap: "break-word",
    justifyContent: "center",
  },
  textStyles: {
    fontSize: "15px",
    padding: 16
  },
  errorDiv:{
    padding: "4px 0px 16px 16px"
  },
  errorMsg:{
    backgroundColor: theme.hv.palette.semantic.sema9,
    width:"100%",
    display: "flex",
    paddingLeft: 10,
    alignItems: "center"
  },
  errorTextStyles: {
    color:theme.hv.palette.accent.acce1,
    fontSize: "12px",
    lineHeight: "18px",
    letterSpacing: "0.36px",
    padding: "17px 16px 17px 10px",
  },
  textStylesCurrentS: {
    fontSize: "10px",
    lineHeight: "14px",
    letterSpacing: "0.36px",
    paddingBottom: 4
  },
  dialogBorder: {
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
    padding: 0,
    marginTop: 16,
  },
  cellFirstStyle: {
    paddingTop: "3px",
    paddingBottom: "3px",
    width: "18%",
    backgroundColor: theme.hv.palette.atmosphere.atmo2,
  },
  cellThirdStyle: {
    paddingTop: "3px",
    paddingBottom: "3px",
    justifyContent: "left",
    textAlign: "left",
    paddingLeft: "180px",
    flexGrow: 9,
    backgroundColor: theme.hv.palette.atmosphere.atmo2,
    color: theme.hv.palette.accent.secondary,
    fontWeight: "600"
  },
  fontStyleCss:{
    color: theme.hv.palette.accent.secondary,
    fontWeight: "600"
  },
  currentName:{
    paddingTop: "8px !important"
  },
  variantStyle:{
      lineHeight: 31
  },
  dialogBorderStyle:{
    padding: "0px !important",
    width: "100% !important"
  }
}));

const CurrentSharingView = (props) => {
  const {
    energyFactor,
    onYesClick,
    displayEnergyFactorErrorMessage,
    displayEnergyFactor,
    handleOnCloseClick
  } = useCurrentSharing(props);
  const { t } = useTranslation();
  const classes = useStyles();
  const theme = useTheme();
  const appStyles = defaultAppStyles();
  let DisplaytableValues = [
    [
      "Current per column",
      "",
      "Open Design",
      "PEXLIM EXLIM *)",
      "EXLIM **)",
      "EXLIM **)",
      "2223",
      "2223",
    ],
  ];
  let DisplaytableValuesNextRows = [
    [
      "A",
      "No in //",
      "2 - 9",
      "2 - 120",
      "2 - 11",
      "12 - 33",
      "Single housing with 2-9// block col.",
      "Mult housing, each with 2-9// block col.",
    ],
    ["I >= 200", "", "1,1", "1,13", "1,1", "1,25", "1,1", "1,25"],
    ["200 > I >= 100", "", "", "1,18", "1,1", "1,3", "1,1", "1,3"],
    ["100 > I >= 50", "", "", "1,25", "1,12", "1,4", "1,12", "1,4"],
    ["50 > I >= 30", "", "", "1,3", "1,15", "1,5", "1,15", "1,5"],
  ];
  return (
    <>
      <HvDialog
        open={true}
        onClose={() => {
          handleOnCloseClick();
        }}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        disableBackdropClick
        className={`${appStyles.dialogHeight} ${classes.dialogStyle}`}
      >
        <HvDialogTitle id="data-binding-title" className={classes.titleStyle} classes={{xxsTitle: classes.variantStyle}} variant="xxsTitle" >
          {`${t("CurrentSharing")}`}
        </HvDialogTitle>
        <HvDialogContent className={classes.contentStyle}>
          <HvGrid container spacing={2}>
            <HvGrid item md={12} className={classes.parentGridStyle}>
              <div className={classes.flexContainer}>
                <div className={classes.flexContainerdiv}>
                  <div
                    className={`${classes.cellContent} ${classes.cellFirstStyle}`}
                  ></div>
                  <div
                    className={`${classes.cellContent} ${classes.cellFirstStyle}`}
                  ></div>
                  <div
                    className={`${classes.cellContent} ${classes.cellThirdStyle}`}
                  >
                    {"Arrester Housing Type"}
                  </div>
                </div>
                {DisplaytableValues.map((value) => {
                  return (
                    <div className={classes.flexContainerdiv}>
                      {value.map((e) => {
                        return (
                          <div
                          className={`${classes.cellContent} ${classes.fontStyleCss}`}
                            style={{
                              backgroundColor:
                                theme.hv.palette.atmosphere.atmo2,
                            }}
                          >
                            {e}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
                {DisplaytableValuesNextRows.map((value) => {
                  return (
                    <div className={classes.flexContainerdiv}>
                      {value.map((e) => {
                        return <div className={classes.cellContent}>{e}</div>;
                      })}
                    </div>
                  );
                })}
              </div>
            </HvGrid>
            <HvGrid item className={classes.currentName}>
              <HvTypography
                className={classes.textStylesCurrentS}
              >
                {t("CurrentSubTitle")}
              </HvTypography>
              <HvTypography
                className={classes.textStylesCurrentS}
              >
                {t("CurrentSubTitleTwo")}
              </HvTypography>
            </HvGrid>
            {(props.defualtEnergyFactor != energyFactor || displayEnergyFactorErrorMessage ) && displayEnergyFactor &&
              <HvGrid item className={classes.dialogBorderStyle}>
                {props.defualtEnergyFactor != energyFactor && (displayEnergyFactorErrorMessage === undefined || displayEnergyFactorErrorMessage === "")  ? (
                  <>
                    <HvDialogTitle
                      className={classes.dialogBorder}
                    ></HvDialogTitle>
                    <HvTypography
                      className={classes.textStyles}
                      variant="highlightText"
                    >
                      {energyFactor ? (
                        t("SuggestedEnergyText") +
                        " " +
                        `${energyFactor}` +
                        ", " +
                        t("SuggestedEnergyTextTwo")
                      ) : (
                        <HvLoading />
                      )}
                    </HvTypography>
                  </>
                ):
                <>
                  <div className={classes.errorDiv}>
                    <div className={classes.errorMsg}>
                    <img alt="danger-icon" src= {ICONS.DANGER}></img>
                    <HvTypography
                      className={classes.errorTextStyles}
                    >
                      {displayEnergyFactorErrorMessage}
                    </HvTypography>
                    </div>
                  </div>
                </>
                }
              </HvGrid>
            }
          </HvGrid>
        </HvDialogContent>
        {(displayEnergyFactorErrorMessage === undefined || displayEnergyFactorErrorMessage === "" )&& !displayEnergyFactor && 
        <HvDialogActions className={classes.actionStyle}></HvDialogActions>}
        {(displayEnergyFactorErrorMessage === undefined || displayEnergyFactorErrorMessage === "" )&& displayEnergyFactor &&
          <HvDialogActions className={classes.actionStyleDisplay}>
            {props.defualtEnergyFactor != energyFactor && (
              <>
                <HvButton
                  disabled={energyFactor ? false : true}
                  id="cancel"
                  category="ghost"
                  onClick={(e) => {
                    props.handleCloseCurrentSharing();
                  }}
                >
                  {t("NoKeepCurrentValue")}
                </HvButton>
                <HvButton
                  disabled={energyFactor ? false : true}
                  id="apply"
                  onClick={(e) => {
                    onYesClick();
                  }}
                  category="primary"
                  type="submit"
                >
                  {t("YesChangeValue")}
                </HvButton>
              </>
            )}
          </HvDialogActions>
        }
      </HvDialog>
    </>
  );
};
export default React.memo(CurrentSharingView);
