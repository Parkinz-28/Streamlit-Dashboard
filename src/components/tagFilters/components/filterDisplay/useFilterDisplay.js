import { useEffect, useState } from "react"
import { VISIBILITY_DATA, VALID, INVALID } from '@core/constants';
import { DEFAULT_DAY } from '@core/config';
import { useSelector, useDispatch } from "react-redux";
import { setVisibilityTempData } from "@pages/projectManagement/projectManagementSlice";
import { useTranslation } from "react-i18next";

function useFilterDisplay(props) {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const visibilityTempData = useSelector((state) => state?.projectDetailsSaveInfo?.visibilityTempData)
    const [startDatePlaceHolder, setStartDatePlaceHolder] = useState(props.data.date?.startDate);
    const [endDatePlaceHolder, setEndDatePlaceHolder] = useState(props.data.date?.endDate);
    const [dateError, setDateError] = useState(VALID);
    const [visibilityData, setVisibilityData] = useState();

    useEffect(() => {
        setVisibilityData(visibilityTempData);
    }, [visibilityTempData])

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

    const onVisibilityCancelHandler = () => {
        props.setApplyFilterData({
            ...props.applyFilterData, visibility: []
        });
        props.setFilterGroupOpen(false);
    }

    const handleCheckBoxClick = (event, item) => {
        const visibilityTempData = visibilityData?.map(element =>
            element?.label === item?.label ? { ...element, selected: event.target.checked } : element
        )
        setVisibilityData(visibilityTempData)
    }

    const onVisibilityClearHandler = () => {
        setVisibilityData(VISIBILITY_DATA);
    }

    const onVisibilityApplyHandler = () => {
        props.setApplyFilterData({ ...props.applyFilterData, visibility: visibilityData });
        dispatch(setVisibilityTempData(visibilityData));
        props.setFilterGroupOpen(false);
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
        setVisibilityData(visibilityTempData);
        props.setSelectedFilter(key);
        setStartDatePlaceHolder(props.data.date?.startDate);
        setEndDatePlaceHolder(props.data.date?.endDate);
        if (evt === null) return;
        props.setFilterGroupOpen(open);
        if (!open) { props.setFilterGroupOpen(false); props.setSelectedFilter() }
    }

    const getPlaceholderData = (visibility) => {
        const visibilityLable = visibility?.filter((val) => val?.selected === true)[0].label;
        const visibilityLableCount = visibility?.filter((val) => val?.selected === true).length - 1;
        if (visibility?.filter((val) => val?.selected === true)?.length > 1) {
            return (
                `${t("Filters.Visibility")} | ${visibilityLable
                } (+${visibilityLableCount
                })`
            )
        } else {
            return (
                `${t("Filters.Visibility")} | ${visibilityLable}`
            )
        }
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
        onDateApplyHandler,
        onVisibilityCancelHandler,
        onVisibilityClearHandler,
        onVisibilityApplyHandler,
        handleCheckBoxClick,
        visibilityData,
        getPlaceholderData
    };
}

export default useFilterDisplay