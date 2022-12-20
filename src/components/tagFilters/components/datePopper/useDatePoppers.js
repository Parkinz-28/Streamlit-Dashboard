import { DEFAULT_DAY } from '../../../../core/config';
import { useState } from 'react';
import { VALID, INVALID } from '../../../../core/constants';

function useDatePoppers() {
    const [dateError, setDateError] = useState(VALID)
    const now = new Date();
    const [startDate, setStartDate] = useState(new Date(now.getFullYear(), now.getMonth(), now.getDate() - DEFAULT_DAY));
    const [endDate, setEndDate] = useState(new Date());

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
          setApplyFilterData({ ...applyFilterData, date: { startDate: startDate, endDate: endDate } })
          setAnchorEl(null);
          setShowContextMenu(false);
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