import { useEffect, useState } from 'react';

function useTagPoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data, pageName, tagIndex, tagName, setApplyHandler, setFilterGroupOpen }) {
  const placeHolder = data[tagIndex].values.map((e) => ({ label: e }));
  const [tagFilterData, setTagFilterData] = useState(placeHolder)

  useEffect(() => {
    setTagFilterData(Object.keys(applyFilterData.ProjectTags).includes(tagName) ? applyFilterData.ProjectTags[tagName] : placeHolder)
  }, [tagIndex])

  const tagsClearFilter = () => {
    let clearedFilter = placeHolder.map((e) => ({ ...e, selected: false }))
    setTagFilterData(clearedFilter)
  }

  const tagsApplyFilter = () => {
    setShowContextMenu(false);
    setApplyFilterData({
      ...applyFilterData, [`${pageName}Tags`]: {
        ...applyFilterData[`${pageName}Tags`],
        [tagName]: tagFilterData
      }
    })
    setAnchorEl(null)
    setApplyHandler(false)
    setFilterGroupOpen(false)
  }

    return{
      tagFilterData,
      setTagFilterData,
      tagsClearFilter,
      tagsApplyFilter
    }
}

export default useTagPoppers