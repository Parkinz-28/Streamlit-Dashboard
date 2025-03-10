import { useTranslation } from "react-i18next";
import {
  HvButton,
  HvDatePicker,
  HvTypography,
  HvStack
} from "@hitachivantara/uikit-react-core";

import useDatePoppers from "./useDatePoppers";
import { css } from "@emotion/css";

const styles = {
  buttonsGroup: css({
    display: "flex",
    gap: "10px",
    marginTop: "20px",
    flexDirection: "row"
  }),
  dateTitle: css({
    marginBottom: "10px",
  }),
  datePicker: css({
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
  }),
};
const DatePopperView = ({
  setShowContextMenu,
  applyFilterData,
  setApplyFilterData,
  setAnchorEl,
  setApplyHandler,
  setFilterGroupOpen,
}) => {
  const { t } = useTranslation();
  const pageStyles = styles;
  const {
    dateChange,
    applyDateHandler,
    dateClearFilter,
    startDate,
    endDate,
    dateError,
  } = useDatePoppers({
    setShowContextMenu,
    applyFilterData,
    setApplyFilterData,
    setAnchorEl,
    setApplyHandler,
    setFilterGroupOpen,
  });

  return (
    <>
      <HvTypography className={pageStyles.dateTitle}>
        {" "}
        {t("Filters.FromTo")}{" "}
      </HvTypography>
      <HvDatePicker
        rangeMode
        className={pageStyles.datePicker}
        placeholder={t("Placeholders.DatePlaceHolderText")}
        statusMessage={
          startDate && endDate
            ? t("Filters.DateStatusMessage")
            : t("Filters.EndDateStatusMessage")
        }
        startValue={startDate}
        endValue={endDate}
        onChange={dateChange}
        status={dateError}
        labels={{
          applyLabel: t("Filters.DateApplyLabel"),
          cancelLabel: t("Filters.DateCancelLabel"),
        }}
      />
      <HvStack className={pageStyles.buttonsGroup}>
        <HvButton id="filter-date-clear" variant="secondarySubtle" onClick={dateClearFilter}>
          {t("Buttons.Clear")}
        </HvButton>
        {startDate && endDate ? (
          <HvButton
            id="filter-date-apply"
            variant="primary"
            onClick={() =>
              applyDateHandler(
                setShowContextMenu,
                applyFilterData,
                setApplyFilterData,
                setAnchorEl
              )
            }
          >
            {t("Buttons.ApplyFilter")}
          </HvButton>
        ) : (
          <HvButton disabled>{t("Buttons.ApplyFilter")}</HvButton>
        )}
      </HvStack>
    </>
  );
};

DatePopperView.propTypes = {};

export { DatePopperView };
