import { VALID, INVALID } from "@core/constants";

export const convertYYYMMDDFormat = (dateString) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };
  export const convertTime = (timeString) => {
    const hours = String(timeString.hours).padStart(2, '0');
    const minutes = String(timeString.minutes).padStart(2, '0');
    const seconds = String(timeString.seconds).padStart(2, '0');

    return `${hours}:${minutes}:${seconds}`
  };
 export const formatEndTime = (updatedEndTime) => {
    if (updatedEndTime === null) {
      const now = new Date();
      const commanTime = ({
        hours: now.getHours().toString().padStart(2, '0'),
        minutes: parseInt(now.getMinutes().toString().padStart(2, '0'),10),
        seconds: parseInt(now.getMinutes().toString().padStart(2, '0'),10)
      })
      return commanTime;
    }
    if (updatedEndTime) {
      const [hours, minutes, seconds] = updatedEndTime.split(":").map(Number);
      const setEndTime = ({
        hours: hours,
        minutes: minutes,
        seconds: seconds
      })
      return setEndTime;
    }
  };
  export const parseStatus = (errors,name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  export const parseStatusMessage = (errors,name) => {
    // Return the error message if it exists, or an empty string if there is no error.
    return errors?.[name]?.message || "";
  };