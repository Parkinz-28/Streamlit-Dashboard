import { useTranslation } from 'react-i18next'
import { makeStyles } from '@mui/styles'
import useTagPoppers from './useTagPoppers';
import {
  HvButton,
  HvPanel,
  HvList,
  HvGrid
} from "@hitachivantara/uikit-react-core";

const useStyles = makeStyles((theme) => ({
  buttonsGroup: {
    display: "flex",
    gap: "10px",
    marginTop: "10px"
  },
  tagList: {
    maxHeight: "220px",
    overflowY: "auto",
    padding: "0"
  },
  topContainer: {
    maxHeight: "170px",
    overflowY: "auto"
  }
}));

const TagPopperView = ({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data, pageName, tagIndex, tagName }) => {
  const { t } = useTranslation();
  const pageStyles = useStyles();
  const {
    tagFilterData,
    setTagFilterData,
    tagsClearFilter,
    tagsApplyFilter
  } = useTagPoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data, pageName, tagIndex, tagName })
  const isCheckboxSelected = tagFilterData.filter((val) => val.selected === true).length > 0;
  return (
    <>
      <HvPanel className={pageStyles.tagList}>
        <HvGrid className={pageStyles.topContainer}>
          <HvList multiSelect useSelector selectable values={tagFilterData} key={tagIndex} onChange={(event) => setTagFilterData([...event])}></HvList>
        </HvGrid>
        <HvGrid className={pageStyles.buttonsGroup}>
          <HvButton category="secondary" onClick={tagsClearFilter}>{t('Clear')}</HvButton>
          {
          isCheckboxSelected ? <HvButton category="primary" onClick={tagsApplyFilter}>{t('ApplyFilter')}</HvButton>
          :
          <HvButton disabled>{t('ApplyFilter')}</HvButton>
          }
        </HvGrid>
      </HvPanel>
    </>
  )
}

TagPopperView.propTypes = {

}

export { TagPopperView };
