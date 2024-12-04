import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { ICONS } from "@assets/icons/icons";
import { HvBaseDropdown, HvButton, HvCheckBox, HvContainer, HvDialogActions, HvListContainer, HvPanel, HvTypography } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import addSourcesDropdownStyles from "../styles/AddSourcesDropdownStyles";

const SourceListDropdownView = ({ buttonHeader }) => {
  const classes = addSourcesDropdownStyles;
  const { t } = useTranslation();

  const [dropdownExpend, setDropdownExpend] = useState(false);

  const renderLabel = (alpha = "A") => {
    return (
      <div>
        <HvTypography variant="xxsStation" className={classes.nodeStationTag}>
          <span className={classes.stationTextStyles}>{"S1"}</span>
        </HvTypography>
        <span className={classes.checkboxLabelStyle}>{`MCT Task ${alpha}`}</span>
      </div>
    );
  };

  const renderCheckboxes = () => {
    return (
      <HvContainer className={classes.checkBoxListContainer}>
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
        <HvCheckBox label={renderLabel()} className={classes.checkBoxStyle} />
      </HvContainer>
    );
  };

  const renderDialogAction = () => {
    return (
      <HvDialogActions className={classes.actionStyle} id="add-sources-dialog-action">
        <HvButton id="add-source-cancel-btn" variant="secondaryGhost">
          {t("Cancel")}
        </HvButton>
        <HvButton id="add-source-submit-btn" type="submit" onClick={() => setDropdownExpend((prevState) => !prevState)} >
          {t("DateApplyLabel")}
        </HvButton>
      </HvDialogActions>
    );
  };


  return (
    <HvBaseDropdown
      component={buttonHeader}
      expanded={dropdownExpend}
      onToggle={() => setDropdownExpend((prevState) => !prevState)}
      placement={"right"}
      classes={{
        inputExtensionOpenShadow: classes.inputExtensionOpenShadow
      }}
      variableWidth
    >
      <HvPanel className={classes.dropdownContainer} id="add-edit-source-drp-panel">
        <HvTypography id="add-fileSources-title" className={classes.dialogTitle}>
          <img
            className={classes.dialogTitleImage}
            src={ICONS.NOPARAMETERS}
            alt="tasknode"
          />
          {t("SelectSources")}
        </HvTypography>
        <form autoComplete="off">
          <HvListContainer className={classes.contentScrollStyle}>
            {renderCheckboxes()}
          </HvListContainer>
          <div className={classes.actionStyleContainer}>
            {renderDialogAction()}
          </div>
        </form>
      </HvPanel>
    </HvBaseDropdown>
  );
};

SourceListDropdownView.propTypes = {
  buttonHeader : PropTypes.element
};

export default SourceListDropdownView;
