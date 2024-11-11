import React from "react";
import PropTypes from "prop-types";
import { ICONS } from "@assets/icons/icons";
import { HvGrid, HvTypography, theme } from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { EXPRESSION } from "@core/constants";
import { css } from "@emotion/css";
function EmptyComponent(props) {
  const { t } = useTranslation();
  const styles = {
    textStyles: css({
      textAlign: "center",
      textTransform: "uppercase",
      fontWeight: 700,
      color: theme.colors.secondary_60,
      fontSize: 10,
    }),
    gridStyles: css({
      display: "flex",
      justifyContent: "center",
      paddingBottom: 20,
    }),
    containerStyles: css({
      padding: 30,
    }),
  };
  const classes = styles;

  return (
    <HvGrid className={classes.containerStyles}>
      <HvGrid className={classes.gridStyles}>
        <img
          src={
            props.variant === EXPRESSION
              ? ICONS.FUNCTIONFORMULA
              : ICONS.DATABINDINGAMPERSAND
          }
          alt="FormulaImage"
        ></img>
      </HvGrid>
      <HvTypography className={classes.textStyles}>
        {props.variant === EXPRESSION ? t("NoExpressions") : t("NoVariable")}
      </HvTypography>
    </HvGrid>
  );
}

EmptyComponent.propTypes = {
  variant: PropTypes.string,
};

EmptyComponent.defaultProps = {
  variant: "",
};

export default React.memo(EmptyComponent);
