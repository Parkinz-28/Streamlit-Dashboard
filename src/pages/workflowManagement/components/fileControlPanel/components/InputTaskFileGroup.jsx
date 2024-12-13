import React, { useState } from "react";
import { HvAccordion, HvCheckBox, HvListContainer } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import fileInputOutputStyles from "../styles/FileInputOutputStyles";
import InputTaskFileItem from "./InputTaskFileItem";

/**
 * Layout to render the row for each selected source task node
 * @returns 
 */
const InputTaskFileGroup = ({source}) => {
  //declared all predefined initial here
  const classes = fileInputOutputStyles;
  const files = source.all_files;
  const [selectedSourceFiles, setSelectedSourceFiles] = useState([...files]);

  const onFileSelection = (event) => {
    const selectedValue = event.target.value;
    const sourceFiles = [...selectedSourceFiles];
    const index = sourceFiles?.findIndex(file => file.path === selectedValue);
    if(index > -1) {
      sourceFiles.splice(index, 1); 
    } else {
      sourceFiles.push(selectedValue);
    };
    setSelectedSourceFiles([...sourceFiles]);
  };


  return (
    <HvAccordion
      className={classes.accordionStyle}
      label={
        <HvCheckBox
          label={source.node_name}
          onClick={(e) => e.stopPropagation()}
          classes={{
            label: classes.inputRowLabel
          }}
          indeterminate={files.length > selectedSourceFiles.length && selectedSourceFiles.length > 0}
          checked={files.length === selectedSourceFiles.length}
        />
      }
    >
      <HvListContainer>
        {
          files?.map(file => (
            <InputTaskFileItem name={file.name} path={file.path} size={file.size} onSelection={onFileSelection} />
          ))
        }
      </HvListContainer>
    </HvAccordion>
  );
};

InputTaskFileGroup.propTypes = {
  source: PropTypes.object
};

export default InputTaskFileGroup;
