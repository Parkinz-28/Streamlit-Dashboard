import React from "react";
import PropTypes from "prop-types";
import { makeStyles } from "@mui/styles";
import { HvDropdown } from "@hitachivantara/uikit-react-core";
import { sortParameterValues } from "../vectorGeneratorUtil";

const useStyles = makeStyles((theme) => ({
  parameterDropDown: {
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
  },
  centeredcontainer : {
    display: "flex",
    alignItems: "center",
    height: "100%",
    paddingLeft: "7px",
    border: "none",
  },
  dropRootList: {
    "& .HvDropdownList-listContainer": {
      padding: 5,
      minHeight: "50px",
      maxHeight: "200px",
      display: "block",
      position: "relative",
      overflowY: "scroll",
    },
  },
}));
const InputParameterDropDown = (props) => {
  const classes = useStyles();
  const parameterValues = sortParameterValues(props.values);
  return (
    <>

      {     
        props?.isLastParameter && !props?.isPublished && !props.isProjectArchived && !props.isViewerRole ? (<HvDropdown
          placeholder="Select Parameter"
          height={148}
          showSearch={true}
          singleSelectionToggle={false}
          hasTooltips
          name={props.parameterName}
          id={props.parameterName}
          className={classes.parameterDropDown}
          classes={{
            rootList: classes.dropRootList,
          }}
          values={parameterValues}
          value={props.parameterName}
          disabled={
            !props.isLastParameter ||
            props.isViewerRole ||
            props.executionStatusFlag ||
            props.isProjectArchived
          }
          readOnly={!props.isLastParameter}
          onChange={(seletedParameter) => {
            props.onChange(seletedParameter);
          }}
        />) : (<div className={classes.centeredcontainer}>{props.parameterName}</div>)
      }

    </>
  )
};
InputParameterDropDown.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isViewerRole: PropTypes.bool,
  isPublished:PropTypes.bool,
  isLastParameter: PropTypes.bool
};

InputParameterDropDown.defaultProps = {
  executionStatusFlag: false,
  isProjectArchived: false,
  isViewerRole: false,
};
export default React.memo(InputParameterDropDown);
