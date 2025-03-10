import React from "react";
import { css } from "@emotion/css";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";

/**
 * To render the Message with heading and text
 */
const BadgeMessageItem =({headingColor, heading, text, backgroundClr}) => {
  const styles = {
    toolTipContent: css({
      "&:not(:last-child)": css({
        paddingBottom: "20px"
      }),
      backgroundColor: `${backgroundClr}`,
    }),
    msgHeading: css({
      marginBottom: "5px"
    }),
    msgText: css({
      paddingLeft: "2px"
    })
  };

  const classes = styles;

  return (
    <div className={classes.toolTipContent} key={heading}>
      <HvTypography variant="caption1" style={{ color: headingColor }} className={classes.msgHeading}>{heading}</HvTypography>
      <HvTypography variant="caption2" className={classes.msgText}>{text}</HvTypography>
    </div>
  );
};

BadgeMessageItem.propTypes = {
  headingColor: PropTypes.string,
  heading: PropTypes.string,
  text: PropTypes.string,
  backgroundClr: PropTypes.string,
};

export default BadgeMessageItem;
