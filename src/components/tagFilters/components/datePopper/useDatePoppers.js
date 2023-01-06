import { DEFAULT_DAY } from '../../../../core/config';
import { useState } from 'react';
import { VALID, INVALID } from '../../../../core/constants';

function useDatePoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, setFilterGroupOpen, setApplyHandler }) {
    const [dateError, setDateError] = useState(VALID)
    const now = new Date();
    const [startDate, setStartDate] = useState((Object.keys(applyFilterData.date).length === 0 ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - DEFAULT_DAY) : applyFilterData.date.startDate));
    const [endDate, setEndDate] = useState((Object.keys(applyFilterData.date).length === 0 ? new Date() : applyFilterData.date.endDate));
    const currentDateVerification = endDate.getFullYear()+String(endDate.getMonth() + 1).padStart(2, '0')+String(endDate.getDate()).padStart(2, '0') === now.getFullYear()+String(now.getMonth() + 1).padStart(2, '0')+String(now.getDate()).padStart(2, '0')
    
    const clearDate = () => {
        setStartDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - DEFAULT_DAY));
        setEndDate(new Date());
        setDateError(VALID);
      }
    
      const dateChange = (startValue, endValue) => {
        setStartDate(startValue)
        setEndDate(endValue)
        if (startValue > new Date() || endValue > new Date()) {
          setDateError(INVALID)
        } else {
          setDateError(VALID)
        }
      }
    
      const applyDateHandler = (setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl) => {
        if (dateError === VALID) {
          currentDateVerification ? setApplyFilterData({ ...applyFilterData, date: { startDate: startDate, endDate: now } }) : setApplyFilterData({ ...applyFilterData, date: { startDate: startDate, endDate: endDate } })
          setAnchorEl(null);
          setShowContextMenu(false);
          setApplyHandler(false);
          setFilterGroupOpen(false)
        }
      }
    
      const dateClearFilter = () => {
        clearDate();
      }

    return{
        dateChange,
        applyDateHandler,
        dateClearFilter,
        startDate,
        endDate,
        dateError
    }
}

export default useDatePoppers