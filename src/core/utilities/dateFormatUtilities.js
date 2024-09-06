import { MILLI_SECONDS, SESSION_EXPIRY_DURATION } from "@core/constants";

export const dateFormating = (data) => {
    const year = new Date(data).getFullYear();
    const month = ("0" + (new Date(data).getMonth() + 1)).slice(-2);
    const date = ("0" + new Date(data).getDate()).slice(-2)
    return `${year}-${month}-${date}`
}

export const dateVerification = (data) => {
    const now = new Date();
    const enteredDate = data.getFullYear() + String(data.getMonth() + 1).padStart(2, '0') + String(data.getDate()).padStart(2, '0');
    const currentDate = now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
    return enteredDate === currentDate;
}

export const getTimeandDate = () => {
    return new Date().getFullYear() + "-" + ('0' + (new Date().getMonth() + 1)).slice(-2) + "-" + ('0' + (new Date().getDate())).slice(-2) + "T" + ('0' + (new Date().getHours())).slice(-2) + ('0' + (new Date().getMinutes())).slice(-2) + ('0' + (new Date().getSeconds())).slice(-2);
}

export const minutesDiff = (dateTimeValue2, dateTimeValue1) => {
  let differenceValue =
    (dateTimeValue2.getTime() - dateTimeValue1.getTime()) / MILLI_SECONDS;
  differenceValue /= SESSION_EXPIRY_DURATION;
  return Math.abs(Math.round(differenceValue));
};

export const visibilityLableArray = (selectedVisibilityData) => {
  const data = selectedVisibilityData?.filter(element => element?.selected === true);
  return data?.map(item => item?.label) || [];
}