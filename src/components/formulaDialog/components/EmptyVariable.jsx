import React from "react";
import { HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { ICONS } from "@assets/icons/icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

function EmptyVariable() {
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
        <img src={ICONS.DATABINDINGAMPERSAND} alt="BindingImage"></img>
      </HvGrid>
      <HvTypography className={classes.textStyles}>
        {t("NoVariable")}
      </HvTypography>
    </HvGrid>
  );
}

export default EmptyVariable;
