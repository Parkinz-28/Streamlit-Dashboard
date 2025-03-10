import React from 'react';
import {
  HvContainer,
  HvTypography,
  HvTag,
  HvGrid,
  theme
} from "@hitachivantara/uikit-react-core";
import { OtherStep } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import Popper from "@mui/material/Popper";

import { INFO } from "@core/constants";
import { css } from '@emotion/css';

function PopperComponent(props) {
  const anchorE1 = Boolean(props.anchorEl);
  const { t } = useTranslation();

  const styles = {
    panel:css( {
      backgroundColor: theme.colors.atmo1,
      width: "310px",
      height: "auto",
      padding: "20px",
    }),
    popperStyle: css({
      boxShadow: "0 2px 12px rgb(65 65 65 / 12%)",
    }),
    containerZeroPadding: css({
      padding: "0% 0%",
    }),
    tagLabel: css({
      margin: "0px 4px 0px 0px",
    }),
    projectName: css({
      width: "78%",
      paddingRight: "5px",
    }),
    titleStyle: css({
      lineBreak: "anywhere",
    }),
    highLighter: css({
      display: "flex",
      alignItems: "center",
    }),
    iconStyle: css({
      width: "16px",
    }),
    projectHeader: css({
      fontSize: "10px",
    }),
  };
  const pageStyles = styles;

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
                  variant="title3"
                  className={pageStyles.titleStyle}
                >
                  {props.data.project_name}
                </HvTypography>
              </HvGrid>
              <HvGrid className={pageStyles.highLighter}>
                <OtherStep className={pageStyles.iconStyle} />
                <HvTypography
                  id="projectLabel"
                  variant="body"
                  className={pageStyles.projectHeader}
                >
                  {t("Projects.projectLabel")}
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
            <HvTypography id="projectMemberLabel" variant="title3">
              {t("Projects.ProjectMemberLabel")}
            </HvTypography>
          </>
        )}
      </HvContainer>
    </Popper>
  );
}

export default React.memo(PopperComponent);
