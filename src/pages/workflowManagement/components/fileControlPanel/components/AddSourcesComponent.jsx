import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useAddSourceStyles from "../styles/AddSourceStyles";
 
 
const AddSourcesComponent = () => {
    const classes = useAddSourceStyles();
    const { t } = useTranslation();
    return (
    <>
      <div id="container" className={classes.addSourceButtonContainer}>
        <div id="content" className={classes.addSourceButtonContent}>
          <img
            className={classes.noParmeterImage}
            src={ICONS.NO_PARAMETER_BLUE}
            alt="noParmeterIcon"
          />
          <HvButton id="addSources" className={classes.addSourcesButton} category="ghost">
            {t("AddSources")}
          </HvButton>                 
        </div>
      </div> 
    </>
    );
};
 
export default AddSourcesComponent;