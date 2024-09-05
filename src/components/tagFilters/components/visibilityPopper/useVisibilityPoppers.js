import { useState } from 'react';
import { VISIBILITY_DATA } from '@core/constants';
import { setVisibilityTempData } from '@pages/projectManagement/projectManagementSlice';
import { useDispatch } from "react-redux";


function useVisibilityPoppers({ applyFilterData, setFilterGroupOpen, setApplyHandler }) {
  const dispatch = useDispatch();

  const visibilitySelectedData = (applyFilterData?.visibility?.length > 0 ? applyFilterData?.visibility : VISIBILITY_DATA)
  const [selectedVisibilityData, setSelectedVisibilityData] = useState(visibilitySelectedData);

  const visibilityClearFilter = () => {
    setSelectedVisibilityData(VISIBILITY_DATA);
  }
  
  const handleCheckBoxClick = (event, item) => {
    const visibilityTempData = selectedVisibilityData?.map(element =>
      element?.label === item?.label ? { ...element, selected: event.target.checked } : element
    )
    setSelectedVisibilityData(visibilityTempData);
  }

  const applyVisibilityHandler = (setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl) => {
    setApplyFilterData({ ...applyFilterData, visibility: selectedVisibilityData });
    dispatch(setVisibilityTempData(selectedVisibilityData));
    setAnchorEl(null);
    setShowContextMenu(false);
    setApplyHandler(false);
    setFilterGroupOpen(false)
  }
  
  return {
    handleCheckBoxClick,
    selectedVisibilityData,
    applyVisibilityHandler,
    visibilityClearFilter,
  }
}
export default useVisibilityPoppers