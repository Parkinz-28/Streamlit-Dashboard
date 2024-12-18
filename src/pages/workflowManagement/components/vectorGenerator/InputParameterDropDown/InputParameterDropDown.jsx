import React from "react";
import PropTypes from "prop-types";
import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { sortParameterValues } from "../vectorGeneratorUtil";
import { css } from "@emotion/css";

const styles = {
  parameterDropDown: css({
    width: 190,
    "& .HvBaseDropdown-selection": {
      height: "32px",
    },
    "& .HvBaseDropdown-header": {
      margin: "0px 0px 3px 0px",
    },
    "& .HvBaseDropdown-rootDisabled": {
      margin: "0px 0px 2px 0px",
    },
  }),
  centeredcontainer : css({
    paddingTop:"8px",
    display: "flex",
    height: "100%",
    paddingLeft: "7px",
    border: "none",
  }),
  dropRootList: css({
    "& .HvDropdownList-listContainer": {
      padding: 5,
      minHeight: "50px",
      maxHeight: "200px",
      display: "block",
      position: "relative",
      overflowY: "scroll",
    },
  }),
};
const InputParameterDropDown = (props) => {
  const classes = styles;
  const parameterValues = sortParameterValues(props.values);
  const {
    isLastParameter,
    isPublished,
    isProjectArchived,
    isViewerRole,
    executionStatusFlag,
    parameterName,
    onChange,
  } = props;

  return (
    <HvDropdown
      placeholder="Select Parameter"
      height={148}
      showSearch={true}
      singleSelectionToggle={false}
      hasTooltips
      name={parameterName}
      id={parameterName}
      className={classes.parameterDropDown}
      classes={{
        rootList: classes.dropRootList,
      }}
      values={parameterValues}
      value={parameterName}
      disabled={
        !isLastParameter ||
        isViewerRole ||
        executionStatusFlag ||
        isProjectArchived ||
        isPublished
      }
      onChange={(selectedParameter) => {
        onChange(selectedParameter);
      }}
    />
  );
};

InputParameterDropDown.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isViewerRole: PropTypes.bool,
  isPublished: PropTypes.bool,
  isLastParameter: PropTypes.bool,
};


export default React.memo(InputParameterDropDown);
