import React from "react";
import { HvAccordion, HvCheckBox, HvListContainer } from "@hitachivantara/uikit-react-core";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import InputTaskFileItem from "./InputTaskFileItem";

/**
 * Layout to render the row for each selected source task node
 * @returns 
 */
const SourceTaskGroup = () => {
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
        <InputTaskFileItem />
        <InputTaskFileItem />
      </HvListContainer>
    </HvAccordion>
  );
};

export default SourceTaskGroup;
