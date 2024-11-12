import React from "react";
import { HvAvatar, HvLoading } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";

import useProfilePic from "./useProfilePic";
import { css } from "@emotion/css";

const styles = {
  // Added width and height to match HvAvatar
  loaderWrapper: css({
    width: "40px",
    height: "40px",
  }),
};

const ProfilePic = (props) => {
  const classes = styles;
  const { image, loading } = useProfilePic(props);
  const getStatusIcon = (props) => {
    const origin_name_char = props["given_name"]?.charAt(0).toUpperCase();
    const last_name_char = props["family_name"]?.charAt(0).toUpperCase();
    return origin_name_char + last_name_char;
  };
  return (
    <>
      {!loading ? (
        image ? (
          <HvAvatar
            src={image}
            style={props?.customstyle} 
            backgroundColor={props?.bgColor}
          />
        ) : (
          <HvAvatar backgroundColor={props?.bgColor} style={props?.customstyle} >
            {getStatusIcon(props?.value)}
          </HvAvatar>
        )
      ) : (
        <HvLoading small className={classes.loaderWrapper} />
      )}
    </>
  );
};
ProfilePic.propTypes = {
  size: PropTypes.string,
  bgColor: PropTypes.string,
};
export default React.memo(ProfilePic);
