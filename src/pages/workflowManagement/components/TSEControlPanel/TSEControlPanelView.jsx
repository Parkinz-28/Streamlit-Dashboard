import React from "react";
import { useTranslation } from "react-i18next";
import useTSEControlPanel from "./useTSEControlPanel";
import { ICONS } from "@assets/icons/icons";
import {
  HvTypography,
  HvButton,
  HvContainer,
  HvPanel,
  HvTooltip,
  HvLoading
} from "@hitachivantara/uikit-react-core";
import {
  Close,
  Info,
} from "@hitachivantara/uikit-react-icons";
import Popper from "@mui/material/Popper";
import useStyles from "./styles";

import {
  EXPAND,
} from "@core/constants";

import TSEDataModel from './datamodel/TSEDataModel';

function TSETaskControlPanelView(props) {
  const {
    anchorEl,
    open,
    panelToggle,
    displayPanel,
    handlePanelClose,
    handleExpandPanel,
    handleClickInfoEnter,
    handleClickInfoLeave,
    loadingInOut,
    isLoading,
  } = useTSEControlPanel(props);
 
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <>
      {props.searchParams.get(EXPAND) && displayPanel && (
        <HvPanel
          width="100%"
          classes={{
            root: classes.panelRoot,
          }}
          className={panelToggle ? classes.expanded : ""}
        >
          <HvContainer className={classes.panelHeader}>
            <div className={classes.title}>
              <img
                className={classes.nodeImage}
                src={ICONS.TASKNODE}
                alt="tasknode"
              />
              <HvTypography
                variant="xxsTitle"
                component="p"
                classes={{
                  xxsTitle: classes.nodeTileStyle,
                }}
              >
                {props?.node?.data?.label}
              </HvTypography>
              <HvButton
                category="semantic"
                icon
                aria-label="Info"
                onMouseLeave={handleClickInfoLeave}
                onMouseOver={handleClickInfoEnter}
              >
                <Info />
              </HvButton>
              <Popper
                open={open}
                anchorEl={anchorEl}
                placement="bottom-start"
                className={classes.popperStyle}
                modifiers={[
                  {
                    name: "flip",
                    enabled: true,
                    options: {
                      altBoundary: false,
                      rootBoundary: "viewport",
                      padding: 8,
                    },
                  },
                ]}
              >
                <HvTypography
                  className={classes.taskGroupTitle}
                  variant="highlightText"
                >
                  {t("DerivedFrom")}: {props?.node?.data?.taskName}
                </HvTypography>
                <HvTypography variant="normalText">
                  {props?.node?.data?.description}
                </HvTypography>
                <HvTypography
                  className={classes.versionGroup}
                  variant="normalText"
                >
                  {t("version")} {props?.node?.data?.version}
                </HvTypography>
              </Popper>
            </div>
            <div className={classes.calculateAlign}>
               
              {!props.isProjectArchived && !loadingInOut && (
                <span></span> 
              )}
              <HvButton onClick={() => handleExpandPanel(!panelToggle)} id="toggle" icon aria-label="Expand/Collapse">
                <img
                  src={panelToggle ? ICONS.COLLAPSE : ICONS.EXPAND}       
                  alt="toggle"
                />
              </HvButton>
              <HvTooltip
                placement="bottom"
                title={
                  <HvTypography position="bottom">{t("Close")}</HvTypography>
                }
              >
                <HvButton
                  id="close"
                  onClick={() => {
                    handlePanelClose();
                  }}
                  icon
                  aria-label="Actions"
                >
                  <Close />
                </HvButton>
              </HvTooltip>
            </div>
          </HvContainer>
          <div className={classes.inputOutputContainer}>
              <div className={classes.inputOutputItem}>
                <div className={classes.inputOutputHeader}>
                  <img src={ICONS.INPUT} alt="tasknode" />
                  <HvTypography>{t("Inputs")}</HvTypography>
                </div>
                <div
                  className={classes.inputOutputContent}
                >
                  
                  {!loadingInOut && !isLoading ? (
                    <TSEDataModel></TSEDataModel>
                  ) : (
                    <HvLoading className={classes.loader} />
                  )}
                </div>
              </div>
            </div>
        </HvPanel>
      )}
    </>
  );
}

export default React.memo(TSETaskControlPanelView);
