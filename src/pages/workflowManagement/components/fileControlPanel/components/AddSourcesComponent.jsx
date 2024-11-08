import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvButton } from "@hitachivantara/uikit-react-core";
import useAddSourceStyles from "../styles/AddSourceStyles";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from "@core/controlAccessIds";
 
 
const AddSourcesComponent = () => {
    const classes = useAddSourceStyles();
    const { t } = useTranslation();
    const { getControlPermission }=useControlPermissionService();
    const hasAccess = getControlPermission(AccessData.arresterTableAccess.accessId);
    
    return (
    <>
      <div id="container" className={classes.addSourceButtonContainer}>
        <div id="content" className={classes.addSourceButtonContent}>
          <img
            className={classes.noParmeterImage}
            src={ICONS.NO_PARAMETER_BLUE}
            alt="noParmeterIcon"
          />
          <HvButton id="addSources" className={classes.addSourcesButton} category="ghost" disabled={!hasAccess}>
            {t("AddSources")}
          </HvButton>                 
        </div>
      </div> 
    </>
    );
};
 
export default AddSourcesComponent;