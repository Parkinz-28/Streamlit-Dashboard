import React from 'react'
import { makeStyles } from "@mui/styles";
import { HvButton, HvGrid, HvTypography } from "@hitachivantara/uikit-react-core";
import { Add } from "@hitachivantara/uikit-react-icons";
import {IMAGES} from "../../../../assets/images/images"
import { useTranslation } from 'react-i18next';

const useStyles = makeStyles((theme) => ({
    content: {
      backgroundColor: "white",
      textAlign: "center",
      padding: "16% 0% ",
    },
    textPadding: {
      paddingBottom: "1%",
    },
  }));

function NoStudyPage() {
    const classes = useStyles();
    const { t } = useTranslation();

  return (
    <div className={classes.content}>
      <img src={IMAGES.NoStudy} alt="No Studies available" />
      <HvTypography variant="disabledText" className={classes.textPadding}>
      {t('NoStudy')}
      </HvTypography>
      <HvButton
        startIcon={<Add style={{ color: "white" }} />}
        category="secondary"
      >
        {" "}
        New Item{" "}
      </HvButton>
    </div>
  );
}

export default NoStudyPage