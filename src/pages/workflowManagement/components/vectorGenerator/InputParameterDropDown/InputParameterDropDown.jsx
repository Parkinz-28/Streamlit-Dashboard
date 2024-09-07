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
    paddingTop:"8px",
    display: "flex",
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
  const {
    isLastParameter,
    isPublished,
    isProjectArchived,
    isViewerRole,
    executionStatusFlag,
    parameterName,
    onChange,
    setIsBlur,
  } = props;
  const shouldRenderDropdown =
    isLastParameter &&
    !isPublished &&
    !isProjectArchived &&
    !isViewerRole &&
    !executionStatusFlag;

  return (
    <>
      {shouldRenderDropdown ? (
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
            isProjectArchived
          }
          readOnly={!isLastParameter}
          onBlur={() => {
            setIsBlur(true);
          }}
          onChange={(selectedParameter) => {
            onChange(selectedParameter);
          }}
        />
      ) : (
        <div className={classes.centeredcontainer}>{parameterName}</div>
      )}
    </>
  );
};

InputParameterDropDown.propTypes = {
  executionStatusFlag: PropTypes.bool,
  isProjectArchived: PropTypes.bool,
  isViewerRole: PropTypes.bool,
  isPublished: PropTypes.bool,
  isLastParameter: PropTypes.bool,
  setIsBlur: PropTypes.func,
};

InputParameterDropDown.defaultProps = {
  executionStatusFlag: false,
  isProjectArchived: false,
  isViewerRole: false,
};

export default React.memo(InputParameterDropDown);
