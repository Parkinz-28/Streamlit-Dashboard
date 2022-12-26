import { useTranslation } from 'react-i18next'
import { makeStyles } from '@mui/styles'
import {
  HvButton,
  HvPanel,
  HvList,
  HvGrid
} from "@hitachivantara/uikit-react-core";
import useStatePoppers from './useStatePoppers';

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

const StatePopperView = ({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data }) => {
  const { t } = useTranslation();

  const {
    stateClearData,
    stateApplyFilter,
    temporaryArray,
    setTemporaryArray
  } = useStatePoppers({ setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl, data })

  const pageStyles = useStyles();
  const isCheckboxSelected = temporaryArray.filter((val) => val.selected === true).length > 0;

  return (
    <HvPanel className={pageStyles.tagList}>
      <HvGrid className={pageStyles.topContainer}>
        <HvList multiSelect useSelector selectable values={temporaryArray} onChange={(evt) => { setTemporaryArray(evt) }}></HvList>
      </HvGrid>
      <HvGrid className={pageStyles.buttonsGroup}>
        <HvButton category="secondary" onClick={() => stateClearData()}> {t('Clear')}</HvButton>
        {
          isCheckboxSelected ? <HvButton category="primary" onClick={() => stateApplyFilter()}> {t('ApplyFilter')}</HvButton>
          :
          <HvButton disabled> {t('ApplyFilter')}</HvButton>
        }
        
      </HvGrid>
    </HvPanel>
  )
}

StatePopperView.propTypes = {

}

export { StatePopperView };
