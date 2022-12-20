import { useState } from 'react';

function useUserPoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data }) {

  const placeHolder = data.map((e) => ({ ...e, label: e.name }));
  const [temporaryArray, setTemporaryArray] = useState(applyFilterData.users.length === 0 ? placeHolder : applyFilterData.users)

    const userClearData = () => {
        setTemporaryArray([...placeHolder]);
    }

    const userApplyFilter = () => {
        setApplyFilterData({ ...applyFilterData, users: temporaryArray });
        setAnchorEl(null);
        setShowContextMenu(false);
    }

    return{
        userClearData,
        userApplyFilter,
        temporaryArray,
        setTemporaryArray
    }
}

export default useUserPoppers