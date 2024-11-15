import React from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import styles from "../styles/AddSourceStyles";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import { AccessData } from "@core/controlAccessIds";
import { useSelector } from "react-redux";
 
 
const AddSourcesComponent = () => {
    const classes = styles;
    const { t } = useTranslation();
    const { getControlPermission }=useControlPermissionService();
    const isPublished = useSelector((state) => state.workspaceStore.isPublished);
    const hasAccess = getControlPermission(AccessData.arresterTableAccess.accessId) && !isPublished;
    const isAddParameterBtnDisabled = useSelector((state) => state.workspaceStore.canvas.selectedNode.possibleSources?.length === 0);
    
    return (
    <>
      <div id="container" className={classes.addSourceButtonContainer}>
        <div id="content" className={classes.addSourceButtonContent}>
          <img
            className={classes.noParmeterImage}
            src={!hasAccess || isAddParameterBtnDisabled ? ICONS.NOPARAMETERS : ICONS.NO_PARAMETER_BLUE}
            alt="noParmeterIcon"
          />
          <HvButton id="addSources" className={classes.addSourcesButton} variant="primarySubtle" disabled={!hasAccess || isAddParameterBtnDisabled}>
            {t("AddSources")}
          </HvButton>                 
        </div>
        { hasAccess && isAddParameterBtnDisabled && (
          <HvTypography className={classes.warningMsgStyle} variant="placeholderText">
            {isAddParameterBtnDisabled && t("SourcesErrorMsg")}
          </HvTypography>
        )}
      </div> 
    </>
    );
};

export default AddSourcesComponent;