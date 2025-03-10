import {
  HvButton,
  HvGrid,
  HvBaseDropdown,
  HvDatePicker,
  HvPanel,
  HvCheckBox,
  HvStack,
  theme
} from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import { Close } from "@hitachivantara/uikit-react-icons";
import { useTranslation } from "react-i18next";
import {
  PROJECT_DATE,
  VISIBILITY
} from "@core/constants";
import useFilterDisplay from "./useFilterDisplay";
import { css } from "@emotion/css";

function FilterDisplayView(props) {
  const { t } = useTranslation();
  const styles = {
    dropDownStyles: css({
      "& .HvBaseDropdown-header": {
        display: "flex",
        border: `1px solid ${theme.colors.secondary}`,
      },
      "& .HvBaseDropdown-selection": {
        padding: "0px 0px 0px 10px",
      },
      "& .HvTypography-body": {
        color: theme.colors.secondary,
      },
      "& .HvBaseDropdown-arrowContainer":{
        pointerEvents: "all",
        position:"inherit",
        top: 0,
        right: 0,
      },
      paddingRight: "8px",
    }),
    dropDownTagStyles: css({
      "& .HvBaseDropdown-header": {
        display: "flex",
        border: `1px solid ${theme.colors.secondary}`,
      },
      "& .HvBaseDropdown-selection": {
        padding: "0px 0px 0px 10px",
      },
      "& .HvTypography-placeholderText": {
        color: theme.colors.secondary,
      },
      paddingRight: "5px",
    }),
    buttonsGroup: css({
      display: "flex",
      gap: "10px",
      marginTop: "10px",
      justifyContent: "space-between",
      flexDirection: "row"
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
    tagList: css({
      maxHeight: "250px",
      padding: "10px",
      width: "max-content",
    }),
    contentGroup: css({
      maxHeight: "170px",
      overflowY: "auto",
    }),
    dateStyles: css({
      backgroundColor: "white",
      padding: "10px",
    }),
    visibilityButtonsGroup: css({
      display: "flex",
      gap: "10px",
      marginTop: "20px",
    }),
  };
  const containerStyles = styles;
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
    onVisibilityCancelHandler,
    onVisibilityClearHandler,
    onVisibilityApplyHandler,
    handleCheckBoxClick,
    visibilityData,
    getPlaceholderData
  } = useFilterDisplay(props);
  
  return (
    <>
      {Object.keys(props.data).join("") === VISIBILITY &&
        (
          props?.data?.visibility?.length !== 0 &&
            props?.data?.visibility?.filter((val) => val?.selected === true).length > 0 && (
            <HvBaseDropdown
              id={t("Filters.Visibility")}
              placeholder={getPlaceholderData(props?.data?.visibility)}
              role="combobox"
              variableWidth
              expanded={
                props.filterGroupOpen && props.selectedFilter === VISIBILITY
              }
              onToggle={(evt, open) => {
                handleToggle(evt, open, VISIBILITY);
              }}
              className={containerStyles.dropDownStyles}
              adornment={
                <Close size="xs" onClick={() => onVisibilityCancelHandler()} />
              }
            >
              <HvPanel className={containerStyles.tagList}>
                {visibilityData?.map((item) => (
                  <div key={item?.label}>
                    <HvCheckBox
                      id={item?.label.toString().toLowerCase().replaceAll(" ", "-")}
                      key={item?.label}
                      label={item?.label}
                      checked={item?.selected}
                      onClick={(event) => {
                        handleCheckBoxClick(event, item);
                      }}
                    /></div>))
                }
                <HvStack className={containerStyles.visibilityButtonsGroup}>
                  <HvButton id="edit-filter-visibility-clear" variant="secondarySubtle" onClick={onVisibilityClearHandler}>
                    {t("Buttons.Clear")}
                  </HvButton>
                  <HvButton id="edit-filter-visibility-apply" onClick={onVisibilityApplyHandler}>
                    {t("Buttons.ApplyFilter")}
                  </HvButton>
                </HvStack>
              </HvPanel>
            </HvBaseDropdown>
          )
        )
      }
      {Object.keys(props.data).join("") === PROJECT_DATE ? (
        Object.keys(props.data.date).length !== 0 &&
          props.data.date.startDate !== null &&
          props.data.date.endDate !== null ? (
          <HvBaseDropdown
            placeholder={`${t("Filters.DateFilter")} | ${formatData(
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
              <Close size="xs" onClick={() => onDateCancelHandler()} />
            }
          >
            <HvGrid className={containerStyles.dateStyles}>
              <HvDatePicker
                rangeMode
                className={containerStyles.datePicker}
                placeholder={t("Placeholders.DatePlaceHolderText")}
                statusMessage={t("Filters.DateStatusMessage")}
                startValue={startDatePlaceHolder}
                endValue={endDatePlaceHolder}
                onChange={dateChange}
                status={dateError}
                labels={{
                  applyLabel: t("Filters.DateApplyLabel"),
                  cancelLabel: t("Filters.DateCancelLabel"),
                }}
              />
              <HvGrid className={containerStyles.buttonsGroup}>
                <HvButton id="edit-filter-date-clear" variant="secondarySubtle" onClick={onDateClearHandler}>
                  {t("Buttons.Clear")}
                </HvButton>
                {startDatePlaceHolder && endDatePlaceHolder ? (
                  <HvButton id="edit-filter-date-apply" variant="primary" onClick={onDateApplyHandler}>
                    {t("Buttons.ApplyFilter")}
                  </HvButton>
                ) : (
                  <HvButton
                    id="edit-filter-date-apply"
                    variant="primary"
                    disabled
                    onClick={onDateApplyHandler}
                  >
                    {t("Buttons.ApplyFilter")}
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

FilterDisplayView.propTypes = {
  data: PropTypes.shape({
    visibility:PropTypes.array
  }),
  selectedFilter: PropTypes.string,
  filterGroupOpen: PropTypes.bool
};

export { FilterDisplayView };
