import { useState } from "react"
import { VALID, INVALID } from '@core/constants';
import { DEFAULT_DAY } from '@core/config';

function useFilterDisplay(props) {
    const [startDatePlaceHolder, setStartDatePlaceHolder] = useState(props.data.date?.startDate);
    const [endDatePlaceHolder, setEndDatePlaceHolder] = useState(props.data.date?.endDate);
    const [dateError, setDateError] = useState(VALID);

    const formatData = (value) => {
        let date = new Date(value);
        const day = date.toLocaleString('default', { day: '2-digit' });
        const month = date.toLocaleString('default', { month: 'short' });
        const year = date.toLocaleString('default', { year: 'numeric' });
        return day + ' ' + month + ' ' + year;
    }

    const dateChange = (startValue, endValue) => {
        setStartDatePlaceHolder(startValue)
        setEndDatePlaceHolder(endValue)
        if (startValue > new Date() || endValue > new Date()) {
            setDateError(INVALID)
        } else {
            setDateError(VALID)
        }
    }

    const onDateCancelHandler = () => {
        props.setApplyFilterData({
            ...props.applyFilterData, date: {}
        });
        props.setFilterGroupOpen(false);
        setDateError(VALID);
    }

    const onDateClearHandler = () => {
        const now = new Date();
        setStartDatePlaceHolder(new Date(now.getFullYear(), now.getMonth(), now.getDate() - DEFAULT_DAY));
        setEndDatePlaceHolder(new Date());
        setDateError(VALID);
    }

    const onDateApplyHandler = () => {
        if (dateError === VALID) {
            props.setApplyFilterData({ ...props.applyFilterData, date: { startDate: startDatePlaceHolder, endDate: endDatePlaceHolder } });
            props.setFilterGroupOpen(false);
        }
    }

    const handleToggle = (evt, open, key) => {
        props.setSelectedFilter(key);
        setStartDatePlaceHolder(props.data.date?.startDate);
        setEndDatePlaceHolder(props.data.date?.endDate);
        if (evt === null) return;
        props.setFilterGroupOpen(open);
        if (!open) { props.setFilterGroupOpen(false);props.setSelectedFilter() }
    }

    return {
        startDatePlaceHolder,
        endDatePlaceHolder,
        handleToggle,
        formatData,
        onDateCancelHandler,
        dateChange,
        dateError,
        onDateClearHandler,
        onDateApplyHandler
    };
}

export default useFilterDisplay