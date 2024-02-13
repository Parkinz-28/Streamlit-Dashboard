import { ACTIVE_LABEL } from '@core/constants';
import { useState } from 'react';

function useStatePoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data, setApplyHandler, setFilterGroupOpen }) {

  const placeHolder = data?.map((e) => ({ ...e, label: e?.description, selected: e?.description === ACTIVE_LABEL ? true : false }));
  const [temporaryArray, setTemporaryArray] = useState(applyFilterData?.states?.length === 0 ? placeHolder : applyFilterData?.states)
  const checkBoxFlag = temporaryArray?.length && temporaryArray.find(
    (e) => e.selected === true
  );

  const stateClearData = () => {
    setTemporaryArray(data?.map((e) => ({ ...e, label: e?.description, selected: false })))
  }

  const stateApplyFilter = () => {
    setApplyFilterData({ ...applyFilterData, states: temporaryArray });
    setAnchorEl(null);
    setShowContextMenu(false);
    setApplyHandler(false);
    setFilterGroupOpen(false)
  }

  return {
    stateClearData,
    stateApplyFilter,
    temporaryArray,
    setTemporaryArray,
    checkBoxFlag
  }
}

export default useStatePoppers