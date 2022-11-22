import { makeStyles } from '@mui/styles'
import { useState } from 'react';
import {
  HvContainer,
  HvInput,
  HvCheckBoxGroup,
  HvCheckBox,
  HvButton,
  HvDatePicker,
  HvTypography,
  HvStack
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from 'react-i18next'
import Popper from '@mui/material/Popper';
import useTagFilter from "./useTagFilter";
import {
  PROJECT, SEARCH, SEARCH_USERS, USER_CHECKBOX_GROUP, SIMPLE_POPPER, ACTIVE, ARCHIVED, COMPLETED,
  DRAFT, ON_HOLD, VALID, INVALID, ROLE_ACCESS_STUDY, FLIP, RIGHT_START, VIEWPORT
} from "./../../core/constants";
import {DEFAULT_DAY} from '../../core/config'
const useStyles = makeStyles((theme) => ({
  panel: {
    backgroundColor: theme.hv.palette.atmosphere.atmo1,
    width: "210px",
    height: "auto",
    padding: "20px",
    "& .HvCheckBoxGroup-root": {
      width: "100%"
    }
  },
  popperStyle: {
    boxShadow: `0 2px 12px ${theme.hv.palette.shadow.shad1}`
  },
  buttonsGroup: {
    display: "flex",
    gap: "10px",
    marginTop: "20px"
  },
  dateTitle: {
    marginBottom: "10px"
  },
  datePicker: {
    "& .HvBaseDropdown-selection": {
      padding: "0px 0px 0px 10px"
    },
    "& .HvDatePicker-icon": {
      display: "none"
    },
    "& .HvActionBar-root": {
      padding: "0px",
      height: "35px"
    },
    "& .HvSingleCalendar-calendarWrapper": {
      padding: "5px"
    },
    "& .HvCalendarHeader-root": {
      marginTop: "0px"
    },
    "& .HvSingleCalendar-dateWrapper": {
      height: "30px"
    }, "& .HvCalendarWeekLabel-calendarDay": {
      height: "30px"
    },
    "& .HvSingleCalendar-calendarDate": {
      height: "25px"
    },
    "& .HvCalendarHeader-input": {
      fontSize: "16px",
      lineHeight: "20px"
    },
    "& .HvSingleCalendar-calendarContainer": {
      minHeight: "300px"
    },
    "& .HvComposedNavigation-navigationContainer": {
      padding: "0px 10px"
    }
  },
  userCheckBoxGroup: {
    marginTop: "5px"
  },
  tagList: {
    maxHeight: "200px",
    overflowY: "auto",
  },
}));

function PopperComponent({ anchorEl, children }) {
  const anchorE1 = Boolean(anchorEl);
  const pageStyles = useStyles();
  return (
    <Popper
      id={anchorE1 ? { SIMPLE_POPPER } : undefined}
      open={anchorE1}
      placement={RIGHT_START}
      anchorEl={anchorEl}
      className={pageStyles.popperStyle}
      modifiers={[
        {
          name: FLIP,
          enabled: true,
          options: {
            altBoundary: false,
            rootBoundary: { VIEWPORT },
            padding: 8,
          },
        }]}>
      <HvContainer className={pageStyles.panel}>
        {children}
      </HvContainer>
    </Popper>
  )
}

export default PopperComponent;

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

const TagsPopper = ({setShowContextMenu, checkTags, applyFilterData, setApplyFilterData, selectedTagName, pageName, tagIndex, setAnchorEl }) => {
  const { t } = useTranslation();
  const { ProjectsTagData, studiesTagData } = useTagFilter();
  var localTags = (applyFilterData?.[`${pageName}Tags`]?.[selectedTagName]?.length > 0) ? applyFilterData?.[`${pageName}Tags`]?.[selectedTagName] : []
  const [tagsCheckboxValues, setTagsCheckboxValues] = useState(checkTags?.length > 0 ? checkTags : localTags?.length > 0 ? localTags : []);
  const tagsCheckboxToggle = (event, value) => {
    setTagsCheckboxValues(value)
  }
  const tagsClearFilter = () => {
    setTagsCheckboxValues([]);
    setAnchorEl(null)
    setShowContextMenu(false)
    setApplyFilterData({
      ...applyFilterData, [`${pageName}Tags`]: {
        ...applyFilterData?.[`${pageName}Tags`],
        [selectedTagName]: []
      }
    })
  }
  const tagsApplyFilter = () => {
    setShowContextMenu(false)
    setApplyFilterData({
      ...applyFilterData, [`${pageName}Tags`]: {
        ...applyFilterData?.[`${pageName}Tags`],
        [selectedTagName]: tagsCheckboxValues
      }
    })
    setAnchorEl(null)
  }
  const pageStyles = useStyles();
  return (
    <>
      <HvStack className={pageStyles.tagList} >
        <HvCheckBoxGroup value={tagsCheckboxValues} onChange={tagsCheckboxToggle} >
          {pageName === PROJECT ? ProjectsTagData?.view_project_tags[tagIndex]?.values?.map((data, index) => <HvCheckBox kay={index} label={data} value={data} />) :
            (pageName === ROLE_ACCESS_STUDY) ? studiesTagData?.search_study_resources_tag[tagIndex]?.values?.map((data, index) => <HvCheckBox kay={index} label={data} value={data} />) : <></>}
        </HvCheckBoxGroup>
      </HvStack>
      <HvStack className={pageStyles.buttonsGroup} >
        <HvButton onClick={tagsClearFilter} category="secondary">{t('Clear')}</HvButton>
        <HvButton onClick={tagsApplyFilter} category="primary">{t('ApplyFilter')}</HvButton>
      </HvStack>
    </>
  )
}
export { TagsPopper }

const DatePopper = ({setShowContextMenu, applyFilterData, setApplyFilterData, setAnchorEl }) => {
  const { t } = useTranslation();
  const pageStyles = useStyles();

  var ourDate = new Date();
  var pastDate = ourDate.getDate() - DEFAULT_DAY;
  ourDate.setDate(pastDate);
  const weekBeforeDate = ourDate;
  const [dateError, setDateError] = useState(VALID)
  const [startDate, setStartDate] = useState(applyFilterData.date.startDate || weekBeforeDate);
  const [endDate, setEndDate] = useState(applyFilterData.date.endDate || new Date());

  const clearDate = () => {
    setStartDate(weekBeforeDate)
    setEndDate(new Date())
    setDateError(VALID)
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
  const dateClearFilter = () => {
    clearDate();
    setApplyFilterData({ ...applyFilterData, date: {} })
    setAnchorEl(null)
    setShowContextMenu(false)
  }
  const dateApplyFilter = () => {
    if (dateError === VALID) {
      setAnchorEl(null)
      setShowContextMenu(false)
      setApplyFilterData({
        ...applyFilterData, date: {
          startDate: startDate,
          endDate: endDate
        }
      })
    }
  }

  return (
    <>
      <HvTypography className={pageStyles.dateTitle} > {t('FromTo')} </HvTypography>
      <HvDatePicker
        className={pageStyles.datePicker}
        placeholder={t("DatePlaceHolderText")}
        rangeMode
        startValue={startDate}
        endValue={endDate}
        onChange={dateChange}
        status={dateError}
        statusMessage={t("DateStatusMessage")}
        labels={{
          applyLabel: t("DateApplyLabel"),
          cancelLabel: t("DateCancelLabel"),
        }}
      />
      <HvStack className={pageStyles.buttonsGroup} >
        <HvButton onClick={dateClearFilter} category="secondary">{t('Clear')}</HvButton>
        <HvButton onClick={dateApplyFilter} category="primary">{t('ApplyFilter')}</HvButton>
      </HvStack>
    </>
  )
}

export { DatePopper }