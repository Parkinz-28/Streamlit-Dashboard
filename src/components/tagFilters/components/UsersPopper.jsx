import { useTranslation } from 'react-i18next'
import { makeStyles } from '@mui/styles'
import { useState } from 'react';
import useTagFilter from "../useTagFilter";
import { SEARCH, SEARCH_USERS,USER_CHECKBOX_GROUP } from '../../../core/constants';
import {
    HvInput,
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
    userCheckBoxGroup: {
      marginTop: "5px"
    },
    tagList: {
      maxHeight: "200px",
      overflowY: "auto",
    },
  }));
  
const UsersPopper = ({setShowContextMenu,applyFilterData, setApplyFilterData, setAnchorEl }) => {
    const { t } = useTranslation();
    const pageStyles = useStyles();
    const [userCheckValues, setUserCheckValues] = useState(applyFilterData?.users)
    const { changeQuery, searchFilterData, addButtonClick } = useTagFilter();
  
    const usersCheckboxToggle = (event, value) => {
      setUserCheckValues(value)
    }
    const userClearFilter = () => {
      setUserCheckValues(() => []);
      setAnchorEl(null)
      setApplyFilterData({ ...applyFilterData, users: [] })
      setShowContextMenu(false)
    }
    const userApplyFilter = () => {
      setApplyFilterData({ ...applyFilterData, users: userCheckValues })
      setAnchorEl(null)
      addButtonClick()
      setShowContextMenu(false)
    }
    console.log(applyFilterData, "applyFilter Data")
    return (
      <>
        <HvInput
          type="search"
          aria-label={SEARCH_USERS}
          placeholder={SEARCH}
          onChange={(event) => changeQuery(event)}
        />
        <HvStack className={pageStyles.tagList} >
          <HvCheckBoxGroup className={pageStyles.userCheckBoxGroup} value={userCheckValues} aria-label={USER_CHECKBOX_GROUP} onChange={usersCheckboxToggle} >
            {searchFilterData.map((data, index) => <HvCheckBox kay={index} label={data.name} value={data.name} />)}
          </HvCheckBoxGroup>
        </HvStack>
        <HvStack className={pageStyles.buttonsGroup} >
          <HvButton onClick={userClearFilter} category="secondary"> {t('Clear')}</HvButton>
          <HvButton onClick={userApplyFilter} category="primary"> {t('ApplyFilter')}
          </HvButton>
        </HvStack>
      </>
    )
  }
  export { UsersPopper }
  