import {
  HvButton,
  HvGrid,
  HvBaseDropdown,
  HvDatePicker,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import {
  PROJECT_DATE
} from "@core/constants";

import useFilterDisplay from "./useFilterDisplay";

function FilterDisplayView(props) {
  const { t } = useTranslation();
  const useStyles = makeStyles((theme) => ({
    dropDownStyles: {
      "& .HvBaseDropdown-header": {
        display: "flex",
        border: `1px solid ${theme.hv.palette.accent.acce1}`,
      },
      "& .HvBaseDropdown-selection": {
        padding: "0px 0px 0px 10px",
      },
      "& .HvTypography-placeholderText": {
        color: theme.hv.palette.accent.acce1,
      },
      paddingRight: "5px",
    },
    dropDownTagStyles: {
      "& .HvBaseDropdown-header": {
        display: "flex",
        border: `1px solid ${theme.hv.palette.accent.acce1}`,
      },
      "& .HvBaseDropdown-selection": {
        padding: "0px 0px 0px 10px",
      },
      "& .HvTypography-placeholderText": {
        color: theme.hv.palette.accent.acce1,
      },
      paddingRight: "5px",
    },
    buttonsGroup: {
      display: "flex",
      gap: "10px",
      marginTop: "10px",
      justifyContent: "space-between",
    },
    datePicker: {
      "& .HvBaseDropdown-selection": {
        padding: "0px 0px 0px 10px",
      },
      "& .HvDatePicker-icon": {
        display: "none",
      },
      "& .HvActionBar-root": {
        padding: "0px",
        height: "35px",
      },
      "& .HvSingleCalendar-calendarWrapper": {
        padding: "5px",
      },
      "& .HvCalendarHeader-root": {
        marginTop: "0px",
      },
      "& .HvSingleCalendar-dateWrapper": {
        height: "30px",
      },
      "& .HvCalendarWeekLabel-calendarDay": {
        height: "30px",
      },
      "& .HvSingleCalendar-calendarDate": {
        height: "25px",
      },
      "& .HvCalendarHeader-input": {
        fontSize: "16px",
        lineHeight: "20px",
      },
      "& .HvSingleCalendar-calendarContainer": {
        minHeight: "300px",
      },
      "& .HvComposedNavigation-navigationContainer": {
        padding: "0px 10px",
      },
    },
    tagList: {
      maxHeight: "250px",
      padding: "10px",
      width: "max-content",
    },
    contentGroup: {
      maxHeight: "170px",
      overflowY: "auto",
    },
    dateStyles: {
      backgroundColor: "white",
      padding: "10px",
    },
  }));
  const containerStyles = useStyles();
  const {
    startDatePlaceHolder,
    endDatePlaceHolder,
    handleToggle,
    formatData,
    onDateCancelHandler,
    dateChange,
    dateError,
    onDateClearHandler,
    onDateApplyHandler,
  } = useFilterDisplay(props);

  return (
    <>
      {Object.keys(props.data).join("") === PROJECT_DATE ? (
        Object.keys(props.data.date).length !== 0 &&
        props.data.date.startDate !== null &&
        props.data.date.endDate !== null ? (
          <HvBaseDropdown
            placeholder={`${t("DateFilter")} | ${formatData(
              props.data.date.startDate
            )} - ${formatData(props.data.date.endDate)}`}
            role="combobox"
            variableWidth
            expanded={
              props.filterGroupOpen && props.selectedFilter === PROJECT_DATE
            }
            onToggle={(evt, open) => {
              handleToggle(evt, open, PROJECT_DATE);
            }}
            className={containerStyles.dropDownStyles}
            adornment={
              <Close iconSize="XS" onClick={() => onDateCancelHandler()} />
            }
          >
            <HvGrid className={containerStyles.dateStyles}>
              <HvDatePicker
                rangeMode
                className={containerStyles.datePicker}
                placeholder={t("DatePlaceHolderText")}
                statusMessage={t("DateStatusMessage")}
                startValue={startDatePlaceHolder}
                endValue={endDatePlaceHolder}
                onChange={dateChange}
                status={dateError}
                labels={{
                  applyLabel: t("DateApplyLabel"),
                  cancelLabel: t("DateCancelLabel"),
                }}
              />
              <HvGrid className={containerStyles.buttonsGroup}>
                <HvButton category="secondary" onClick={onDateClearHandler}>
                  {t("Clear")}
                </HvButton>
                {startDatePlaceHolder && endDatePlaceHolder ? (
                  <HvButton category="primary" onClick={onDateApplyHandler}>
                    {t("ApplyFilter")}
                  </HvButton>
                ) : (
                  <HvButton
                    category="primary"
                    disabled
                    onClick={onDateApplyHandler}
                  >
                    {t("ApplyFilter")}
                  </HvButton>
                )}
              </HvGrid>
            </HvGrid>
          </HvBaseDropdown>
        ) : (
          ""
        )
      ) : (
        ""
      )}
    </>
  );
}

FilterDisplayView.propTypes = {};

export { FilterDisplayView };
