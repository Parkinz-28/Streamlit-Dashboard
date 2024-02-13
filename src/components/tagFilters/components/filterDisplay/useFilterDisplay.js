import { useState } from "react"

import { VALID, INVALID } from '@core/constants';
import { DEFAULT_DAY } from '@core/config';

function useFilterDisplay(props) {

    const [userPlaceHolder, setUserPlaceHolder] = useState(props.data.users);
    const [statePlaceHolder, setStatePlaceHolder] = useState(props.data.states);
    const [startDatePlaceHolder, setStartDatePlaceHolder] = useState(props.data.date?.startDate);
    const [endDatePlaceHolder, setEndDatePlaceHolder] = useState(props.data.date?.endDate);
    const [tagPlaceHolder, setTagPlaceHolder] = useState([]);
    const [currentFilterState, setCurrentFilterState] = useState([]);
    const [dateError, setDateError] = useState(VALID);
    const [tagIndex, setTagIndex] = useState();


    const filterChangeHandler = (event) => {
        setCurrentFilterState([...event]);
        setStatePlaceHolder([...event]);
    }

    const onUserCancelHandler = () => {
        props.setApplyFilterData({
            ...props.applyFilterData, users: props.applyFilterData.users.map((e) => ({ ...e, selected: false }))
        });
        props.setFilterGroupOpen(false);
    }

    const onUserClearHandler = () => {
        const users = props.data.users.map((e) => ({ ...e, selected: false }));
        setUserPlaceHolder([...users]);
        filterChangeHandler([...users]);
    }

    const onUserApplyHandler = () => {
        if (currentFilterState.length === 0) {
            props.setApplyFilterData({ ...props.applyFilterData });
            props.setFilterGroupOpen(false);
        } else {
            props.setApplyFilterData({ ...props.applyFilterData, users: currentFilterState });
            props.setFilterGroupOpen(false);
            setCurrentFilterState([]);
        }
    }

    const onStateCancelHandler = () => {
        props.setApplyFilterData({
            ...props.applyFilterData, states: props.applyFilterData.states.map((e) => ({ ...e, selected: false }))
        });
        props.setFilterGroupOpen(false);
    }

    const onStateClearHandler = () => {
        const states = props?.data?.states?.map((e) => ({ ...e, selected: false}));
        setStatePlaceHolder([...states]);
        filterChangeHandler([...states]);
    }

    const onStateApplyHandler = () => {
        if (currentFilterState.length === 0) {
            props.setApplyFilterData({ ...props.applyFilterData });
            props.setFilterGroupOpen(false);
        } else {
            props.setApplyFilterData({ ...props.applyFilterData, states: currentFilterState });
            props.setFilterGroupOpen(false);
            setCurrentFilterState([])
        }
    }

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

    const handleToggle = (evt, open, key, index) => {
        setTagIndex(index);
        props.setSelectedFilter(key);
        setUserPlaceHolder(props.data.users);
        setStatePlaceHolder(props.data.states);
        setStartDatePlaceHolder(props.data.date?.startDate);
        setEndDatePlaceHolder(props.data.date?.endDate);
        setTagPlaceHolder(props.data.ProjectTags?.[key])
        if (evt === null) return;
        props.setFilterGroupOpen(open);
        if (!open) { props.setFilterGroupOpen(false); setTagIndex(); props.setSelectedFilter() }
    }

    const onTagCancelHandler = (keyValue) => {
        delete props.applyFilterData.ProjectTags[keyValue];
        props.setApplyFilterData({ ...props.applyFilterData })
    }

    const onTagClearHandler = (keyValue) => {
        const tags = props.applyFilterData.ProjectTags[keyValue].map((e) => ({ ...e, selected: false }));
        setTagPlaceHolder([...tags]);
        setCurrentFilterState([...tags]);
    }

    const onTagApplyHandler = (keyValue) => {
        if (currentFilterState.length === 0) {
            props.setApplyFilterData({ ...props.applyFilterData });
            props.setFilterGroupOpen(false);
        } else {
            props.setApplyFilterData({ ...props.applyFilterData, ProjectTags: { ...props.applyFilterData.ProjectTags, [`${keyValue}`]: currentFilterState } })
            props.setFilterGroupOpen(false);
            setCurrentFilterState([]);
        }
    }

    return {
        userPlaceHolder,
        statePlaceHolder,
        startDatePlaceHolder,
        endDatePlaceHolder,
        tagPlaceHolder,
        handleToggle,
        filterChangeHandler,
        onUserClearHandler,
        onUserApplyHandler,
        onUserCancelHandler,
        onStateClearHandler,
        onStateApplyHandler,
        onStateCancelHandler,
        formatData,
        onDateCancelHandler,
        dateChange,
        dateError,
        onDateClearHandler,
        onDateApplyHandler,
        onTagCancelHandler,
        tagIndex,
        onTagClearHandler,
        onTagApplyHandler,
    };
}

export default useFilterDisplay