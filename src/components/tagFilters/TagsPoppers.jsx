import { makeStyles } from '@mui/styles'
import {
  HvContainer,
  HvGrid,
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
      id={anchorE1 ? 'simple-popper' : undefined}
      open={anchorE1}
      placement="right-start"
      anchorEl={anchorEl}
      className={pageStyles.popperStyle}
      modifiers={[
        {
          name: 'flip',
          enabled: true,
          options: {
            altBoundary: false,
            rootBoundary: 'viewport',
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

const UsersPopper = ({ setAnchorEl }) => {
  const { t } = useTranslation();
  const pageStyles = useStyles();
  const { count, onClickMinus, onClickPlus, changeQuery, searchFilterData, userCheckValues, setUserCheckValues, usersCheckboxToggle, userApplyButton, applyFilterData, } = useTagFilter();

  return (
    <>
      <HvInput
        type="search"
        aria-label="Select country"
        placeholder="Search"
        onChange={(event) => changeQuery(event)}

      />
      <HvStack className={pageStyles.tagList} >
        <HvCheckBoxGroup className={pageStyles.userCheckBoxGroup} value={userCheckValues} aria-label="Non-visible label sample" onChange={usersCheckboxToggle} >
          {searchFilterData.map((data, index) => <HvCheckBox kay={index} label={data.name} value={data.name} />)}
        </HvCheckBoxGroup>
      </HvStack>
      <HvGrid className={pageStyles.buttonsGroup} >
        <HvButton onClick={() => { onClickPlus(); setUserCheckValues([]) }} category="secondary"> {t('Clear')}</HvButton>
        <HvButton onClick={() => {
          userApplyButton()
          onClickMinus()
          setAnchorEl(null)
        }} category="primary"> {t('ApplyFilter')}
        </HvButton>
      </HvGrid>
    </>
  )
}
export { UsersPopper }

const StatePopper = ({ setAnchorEl }) => {
  const { t } = useTranslation();
  const { stateCheckBoxValues, setStateCheckBoxValues, stateChecboxToggle, stateApplyButton, stateData } = useTagFilter();
  const pageStyles = useStyles();
  return (<>
    <HvCheckBoxGroup value={stateCheckBoxValues} aria-label="Non-visible label sample" onChange={stateChecboxToggle} >
      {stateData.project_status?.map((data, index) => <HvCheckBox kay={index}
        label={`${data.project_status == "ACTIVE" ? "Active" :
          data.project_status === "ARCHIVED" ? "Archived" :
            data.project_status === "COMPLETED" ? "Completed" :
              data.project_status === "DRAFT" ? "Draft" :
                data.project_status === "ON_HOLD" ? "On Hold" : data.project_status}`} value={data.project_status} />)}
    </HvCheckBoxGroup>
    <HvGrid className={pageStyles.buttonsGroup} >
      <HvButton onClick={() => setStateCheckBoxValues([])} category="secondary">{t('Clear')}</HvButton>
      <HvButton onClick={() => {
        stateApplyButton()
        setAnchorEl(null)
      }} category="primary">{t('ApplyFilter')}</HvButton>
    </HvGrid>
  </>)
}
export { StatePopper }

const TagsPopper = ({ tagIndex, setAnchorEl }) => {
  const { t } = useTranslation();
  const { tagsCheckboxValues, setTagsCheckboxValues, tagsCheckboxToggle, tagsApplyButton,
    ProjectsTagData, studiesTagData, pageLocation } = useTagFilter()
  const pageStyles = useStyles();
  return (
    <>
      <HvStack className={pageStyles.tagList} >
        <HvCheckBoxGroup value={tagsCheckboxValues} aria-label="Non-visible label sample" onChange={tagsCheckboxToggle} >
          {pageLocation == "project" ? ProjectsTagData?.view_project_tags[tagIndex]?.values?.map((data, index) => <HvCheckBox kay={index} label={data} value={data} />) :
            studiesTagData?.search_study_resources_tag[tagIndex]?.values?.map((data, index) => <HvCheckBox kay={index} label={data} value={data} />)}
        </HvCheckBoxGroup>
      </HvStack>
      <HvGrid className={pageStyles.buttonsGroup} >
        <HvButton onClick={() => {
          setTagsCheckboxValues([])
        }} category="secondary">{t('Clear')}</HvButton>
        <HvButton onClick={() => {
          tagsApplyButton()
          setAnchorEl(null)
        }
        } category="primary">{t('ApplyFilter')}</HvButton>
      </HvGrid>
    </>
  )
}
export { TagsPopper }

const DatePopper = ({ setAnchorEl }) => {
  const { t } = useTranslation();
  const pageStyles = useStyles();
  const { endDate, startDate, dateError, dateChange, clearDate, applyDate } = useTagFilter();

  return (
    <>
      <HvTypography className={pageStyles.dateTitle} > {t('FromTo')} </HvTypography>
      <HvDatePicker
        className={pageStyles.datePicker}
        placeholder="Select a range"
        rangeMode
        startValue={startDate}
        endValue={endDate}
        onChange={dateChange}
        status={dateError}
        statusMessage="Neither dates can be in the future"
        labels={{
          applyLabel: "Apply",
          cancelLabel: "Cancel",
        }}
      />
      <HvGrid className={pageStyles.buttonsGroup} >
        <HvButton onClick={clearDate} category="secondary">{t('Clear')}</HvButton>
        <HvButton onClick={() => {
          applyDate()
          if (dateError === "valid") {
            setAnchorEl(null)
          }
        }} category="primary">{t('ApplyFilter')}</HvButton>
      </HvGrid>
    </>
  )
}

export { DatePopper }