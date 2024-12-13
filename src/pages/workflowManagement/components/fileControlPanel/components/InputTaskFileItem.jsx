import React from "react";
import { ICONS } from "@assets/icons/icons";
import { HvButton, HvCheckBox, HvListItem, HvTypography } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import PropTypes from "prop-types";

const InputTaskFileItem = ({name, path, size, onSelection}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const navIcon = "@";


  /**
   * Method to render the label with the node of html for a checkbox in a row
   * @returns 
   */
   const renderCheckboxLabel = () => {
    return (
        <HvTypography className={classes.inputItemLabel}>
            <HvButton className={classes.inputItemNavIcon} variant="secondaryGhost">{navIcon}</HvButton>
            <img
                className={classes.inputDocIcon}
                src={ICONS.DOC_BLACK}
                alt="doc-icon"
            />
            <HvTypography className={classes.inputFileText} variant="caption1">
                <b>{`${name}`}</b> | {`${size}`}
            </HvTypography>
        </HvTypography>
    );
  };

  return (
    <HvListItem className={classes.listItem}>
      <HvCheckBox value={path} label={renderCheckboxLabel()} className={classes.inputItemCheckbox} onChange={(event) => onSelection(event)} checked />
    </HvListItem>
  );
};

InputTaskFileItem.propTypes = {
  name: PropTypes.string,
  path: PropTypes.string,
  size: PropTypes.string,
  onSelection: PropTypes.func
};

export default InputTaskFileItem;
