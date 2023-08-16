import { useState } from 'react';

function useStatePoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data, setApplyHandler, setFilterGroupOpen }) {

  const placeHolder = data.map((e) => ({ ...e, label: e.description }));
  const [temporaryArray, setTemporaryArray] = useState(applyFilterData.states.length === 0 ? placeHolder : applyFilterData.states)

  const stateClearData = () => {
    setTemporaryArray([...placeHolder])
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
    setTemporaryArray
  }
}

export default useStatePoppers