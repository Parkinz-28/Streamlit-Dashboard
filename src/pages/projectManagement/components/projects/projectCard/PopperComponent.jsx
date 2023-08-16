import { makeStyles } from "@mui/styles";
import {
  HvContainer,
  HvTypography,
  HvTag,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import { OtherStep } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import Popper from "@mui/material/Popper";
import { INFO } from "../../../../../core/constants";
import React from "react";

function PopperComponent(props) {
  const anchorE1 = Boolean(props.anchorEl);
  const { t } = useTranslation();

  const useStyles = makeStyles((theme) => ({
    panel: {
      backgroundColor: theme.hv.palette.atmosphere.atmo1,
      width: "310px",
      height: "auto",
      padding: "20px",
    },
    popperStyle: {
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    },
    containerZeroPadding: {
      padding: "0% 0%",
    },
    tagLabel: {
      margin: "0px 4px 0px 0px",
    },
    projectName: {
      width: "78%",
      paddingRight: "5px",
    },
    titleStyle: {
      lineBreak: "anywhere",
    },
    highLighter: {
      display: "flex",
      alignItems: "center",
    },
    iconStyle: {
      width: "16px",
    },
    projectHeader: {
      fontSize: "10px",
    },
  }));
  const pageStyles = useStyles();

  return (
    <Popper
      open={anchorE1}
      placement="right-start"
      anchorEl={props.anchorEl}
      className={pageStyles.popperStyle}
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
      <HvContainer className={pageStyles.panel}>
        {props.panelOpen == INFO ? (
          <>
            <HvGrid container>
              <HvGrid item className={pageStyles.projectName}>
                <HvTypography
                  id="projectName"
                  variant="xsTitle"
                  className={pageStyles.titleStyle}
                >
                  {props.data.project_name}
                </HvTypography>
              </HvGrid>
              <HvGrid className={pageStyles.highLighter}>
                <OtherStep className={pageStyles.iconStyle} />
                <HvTypography
                  id="projectLabel"
                  variant="normalText"
                  className={pageStyles.projectHeader}
                >
                  {t("projectLabel")}
                </HvTypography>
              </HvGrid>
            </HvGrid>
            <HvContainer className={pageStyles.containerZeroPadding}>
              {props.data.tags.map((e) => {
                return (
                  <HvTag label={e.name} className={pageStyles.tagLabel}></HvTag>
                );
              })}
            </HvContainer>{" "}
          </>
        ) : (
          <>
            <HvTypography id="projectMemberLabel" variant="xsTitle">
              {t("ProjectMemnerLabel")}
            </HvTypography>
          </>
        )}
      </HvContainer>
    </Popper>
  );
}

export default React.memo(PopperComponent);
