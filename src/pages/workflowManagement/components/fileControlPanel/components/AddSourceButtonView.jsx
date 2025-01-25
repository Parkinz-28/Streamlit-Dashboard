import React from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvTypography } from "@hitachivantara/uikit-react-core";
import { AccessData } from "@core/controlAccessIds";
import useControlPermissionService from "@core/controls/useControlPermissionService";
import addSourceStyles from "../styles/AddSourceStyles";
import SourceListDropdownView from "./SourceListDropdownView";
 
/**
 * This is the layout for the add sources button section in the file control panel
 */
const AddSourceButtonView = () => {
  //declared all predefined initial here
  const classes = addSourceStyles;
  const { t } = useTranslation();
  const { getControlPermission } = useControlPermissionService();

  //declared all selector here
  const isPublished = useSelector((state) => state.workspaceStore.isPublished);
  const isAddParameterBtnDisabled = useSelector((state) => state.workspaceStore.canvas.selectedNode.possibleSources?.length === 0);

  //declared all dependent initial here
  const hasAccess = getControlPermission(AccessData.arresterTableAccess.accessId) && !isPublished;
  const addSourceButton = (
    <div className={classes.addSourcesButtonContent}>
      <HvButton id="addSources" className={`${(!hasAccess || isAddParameterBtnDisabled) && classes.disabledButton} ${classes.addSourcesButton}`} variant="primarySubtle" disabled={!hasAccess || isAddParameterBtnDisabled}>
        {t("Buttons.AddSources")}
      </HvButton>
    </div>
  );

  return (
    <div id="container" className={classes.addSourceButtonContainer}>
      <div id="content" className={classes.addSourceButtonContent}>
        <img
          className={classes.noParmeterImage}
          src={!hasAccess || isAddParameterBtnDisabled ? ICONS.NOPARAMETERS : ICONS.NO_PARAMETER_BLUE}
          alt="noParmeterIcon"
        />
        <SourceListDropdownView buttonHeader={addSourceButton} isEdit={false} />
        {hasAccess && isAddParameterBtnDisabled && (
          <HvTypography className={classes.warningMsgStyle} variant="placeholderText">
            {isAddParameterBtnDisabled && t("Global.SourcesErrorMsg")}
          </HvTypography>
        )}
      </div>
    </div>
  );
};
 
export default AddSourceButtonView;
