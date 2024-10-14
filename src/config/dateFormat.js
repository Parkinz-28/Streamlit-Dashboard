import dayjs from 'dayjs';
const dateFormat = () => {
    dayjs.updateLocale(dayjs.locale(),
        {
            calendar: {
                sameDay: '[Today at] HH:mm',
                lastDay: '[Yesterday at] HH:mm',
            },
            formats: {
                LT: "HH:mm",
                LTS: "HH:mm:ss",
                L: "YYYY-MM-DD"
            }
        });
}
export default dateFormat;