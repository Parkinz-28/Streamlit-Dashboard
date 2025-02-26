import React, { useEffect, useState } from "react";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import useTimeAgo from "./useTimeAgo";


const TimeAgo = ({ timestamp, justText = false, ...others}) => {

  const { getIntervalDuration , getTimeAgo} = useTimeAgo();
  const [timeAgo, setTimeAgo] = useState("");
  const time = new Date(timestamp);

  useEffect(() => {
    // Function to update the timeAgo state
    const update = () => {
      setTimeAgo(getTimeAgo(time));
    };

    // Initial update
    update();

    // Get the interval duration for updating the timeAgo state
    const intervalDuration = getIntervalDuration(time);

    // Set up the interval if intervalDuration is defined
    let interval;
    if (intervalDuration) {
      interval = setInterval(update, intervalDuration);
    }

    // Clean up the interval on component unmount or when dependencies change
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [time]);

  if (justText && time) return <>{timeAgo}</>;
  return (
    <HvTypography {...others}>
      {!time ? "-" : timeAgo}
    </HvTypography>
  );
};

TimeAgo.propTypes = {
    timestamp: PropTypes.string,
    justText: PropTypes.bool,
}

export default React.memo(TimeAgo);
