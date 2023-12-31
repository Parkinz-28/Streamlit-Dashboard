import React from "react";
import PropTypes from "prop-types";
import { ICONS } from "@assets/icons/icons";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { EXPRESSION } from "@core/constants";

function EmptyComponent(props) {
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    textStyles: {
      textAlign: "center",
      textTransform: "uppercase",
      fontWeight: 700,
      color: theme.hv.palette.atmosphere.atmo5,
      fontSize: 10,
    },
    gridStyles: {
      display: "flex",
      justifyContent: "center",
      paddingBottom: 20,
    },
    containerStyles: {
      padding: 30,
    },
  }));
  const classes = useStyles();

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

EmptyComponent.prototype = {
  variant: PropTypes.string,
};

EmptyComponent.defaultProps = {
  variant: "",
};

export default React.memo(EmptyComponent);
