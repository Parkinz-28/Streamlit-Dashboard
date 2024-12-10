import React from "react";
import { HvAccordion, HvCheckBox, HvListContainer } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import PropTypes from "prop-types";

/**
 * Layout to render the row for each selected source task node
 * @returns 
 */
const InputTaskFileGroup = ({children}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;

  return (
    <HvAccordion
      className={classes.accordionStyle}
      label={
        <HvCheckBox
          label={"Task A"}
          onClick={(e) => e.stopPropagation()}
          classes={{
            label: classes.inputRowLabel
          }}
        />
      }
    >
      <HvListContainer>
        {children}
      </HvListContainer>
    </HvAccordion>
  );
};

InputTaskFileGroup.propTypes = {
  children: PropTypes.node
};

export default InputTaskFileGroup;
