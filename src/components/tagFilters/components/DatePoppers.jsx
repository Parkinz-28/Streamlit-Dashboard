import { useTranslation } from 'react-i18next'
import { DEFAULT_DAY } from '../../../core/config';
import { makeStyles } from '@mui/styles'
import { useState } from 'react';
import { VALID, INVALID} from '../../../core/constants';


import {
    HvButton,
    HvDatePicker,
    HvTypography,
    HvStack
  } from "@hitachivantara/uikit-react-core";
const useStyles = makeStyles((theme) => ({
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
    }
  }));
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