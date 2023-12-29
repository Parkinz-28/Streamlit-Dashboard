import React from "react";
import { ICONS } from "@assets/icons/icons";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

function EmptyExpression() {
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    textStyles: {
      textAlign: "center",
      textTransform: "uppercase",
      fontWeight: 700,
      color: theme.hv.palette.atmosphere.atmo5,
      fontSize: 10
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
        <img src={ICONS.FUNCTIONFORMULA} alt="FormulaImage"></img>
      </HvGrid>
      <HvTypography className={classes.textStyles}>
        {t("NoExpressions")}
      </HvTypography>
    </HvGrid>
  );
}

export default EmptyExpression;
