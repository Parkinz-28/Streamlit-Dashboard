import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import localizedFormat from "dayjs/plugin/localizedFormat";
import { useTranslation } from "react-i18next";

  dayjs.extend(relativeTime);
  dayjs.extend(localizedFormat);


const useTimeAgo = () =>{
  const { t }= useTranslation();

  const getFormattedTime = (time) => time.format("YYYY-MM-DD HH:mm");

  const getFutureTimeLabel = (time, now, t) => {
    const diffSeconds = Math.abs(now.diff(time, "second"));
    const diffMinutes = Math.abs(now.diff(time, "minute"));
  
    if (diffSeconds < 20) return  t("TimeAgo.few_seconds");
    if (diffMinutes < 60) return time.fromNow();
    if (time.isSame(now, "day")) return `${t("TimeAgo.today")}, ${time.format("HH:mm")}`;
    if (time.isSame(now.add(1, "day"), "day")) return `${"TimeAgo.tomorrow"}, ${time.format("HH:mm")}`;
    
    return getFormattedTime(time);
  };
  
  const getPastTimeLabel = (time, now, t) => {
    const diffSeconds = now.diff(time, "second");
    const diffMinutes = now.diff(time, "minute");
  
    if (diffSeconds < 5) return t("TimeAgo.now"); 
    if (diffMinutes < 60) return time.fromNow();
    if (time.isSame(now, "day")) return `${t("TimeAgo.today")}, ${time.format("HH:mm")}`;
    if (time.isSame(now.subtract(1, "day"), "day")) return `${t("TimeAgo.yesterday")}, ${time.format("HH:mm")}`;
  
    return getFormattedTime(time);
  };
  
   const getTimeAgo = (timestamp) => {
    const now = dayjs();
    const time = dayjs(timestamp);
  
    return now.isBefore(time) ? getFutureTimeLabel(time, now, t) : getPastTimeLabel(time, now, t);
  };
  
   const getIntervalDuration = (timestamp) => {
    const now = dayjs();
    const time = dayjs(timestamp);
    const diffSeconds = now.diff(time, "second");
    const diffMinutes = now.diff(time, "minute");
  
    if (diffSeconds < 120 && diffSeconds > -120) {
      return 2000; // 2 seconds
    } else if (diffMinutes < 60 && diffMinutes > -60) {
      return 60000; // 1 minute
    } else {
      return 60000 * 60; // No interval
    }
  };
  
  return {
    getTimeAgo,
    getIntervalDuration
  }
}

export default useTimeAgo;

