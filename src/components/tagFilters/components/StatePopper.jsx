import { useTranslation } from 'react-i18next'
import { makeStyles } from '@mui/styles'
import { PROJECT,ACTIVE, ARCHIVED, DRAFT, COMPLETED, ON_HOLD} from '../../../core/constants';
import { useState } from 'react';
import useTagFilter from "../useTagFilter";
import {
    HvCheckBoxGroup,
    HvCheckBox,
    HvButton,
    HvStack
  } from "@hitachivantara/uikit-react-core";
const useStyles = makeStyles((theme) => ({
    buttonsGroup: {
      display: "flex",
      gap: "10px",
      marginTop: "20px"
    },
    tagList: {
      maxHeight: "200px",
      overflowY: "auto",
    },
  }));

const StatePopper = ({setShowContextMenu, pageName, applyFilterData, setApplyFilterData, setAnchorEl }) => {
    const { t } = useTranslation();
    const stateApplyData = pageName === PROJECT ? applyFilterData?.ProjectState : applyFilterData?.StudyState
    const [stateCheckBoxValues, setStateCheckBoxValues] = useState(stateApplyData)
    const { stateData } = useTagFilter();
    const stateChecboxToggle = (event, value) => {
      setStateCheckBoxValues(value)
    }
    const stateClearFilter = () => {
      setApplyFilterData({ ...applyFilterData, [`${pageName}State`]: [] })
      setStateCheckBoxValues([])
      setAnchorEl(null)
      setShowContextMenu(false)
    }
    const stateApplyFilter = () => {
      setApplyFilterData({ ...applyFilterData, [`${pageName}State`]: stateCheckBoxValues })
      setAnchorEl(null)
      setShowContextMenu(false)
    }
    const pageStyles = useStyles();
  
    return (<>
      <HvCheckBoxGroup value={stateCheckBoxValues} onChange={stateChecboxToggle} >
        {stateData.project_status?.map((data, index) => <HvCheckBox kay={index}
          label={`${data.project_status === ACTIVE ? t('Active') :
            data.project_status === ARCHIVED ? t('Archived') :
              data.project_status === COMPLETED ? t('Completed') :
                data.project_status === DRAFT ? t('Draft') :
                  data.project_status === ON_HOLD ? t('OnHold') : data.project_status}`} value={data.project_status} />)}
      </HvCheckBoxGroup>
      <HvStack className={pageStyles.buttonsGroup} >
        <HvButton onClick={stateClearFilter} category="secondary">{t('Clear')}</HvButton>
        <HvButton onClick={stateApplyFilter} category="primary">{t('ApplyFilter')}</HvButton>
      </HvStack>
    </>)
  }
  export { StatePopper }
  