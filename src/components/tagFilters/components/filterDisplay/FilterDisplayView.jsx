import {
  HvButton,
  HvGrid,
  HvBaseDropdown,
  HvDatePicker,
  HvPanel,
  HvCheckBox,
  HvStack
} from "@hitachivantara/uikit-react-core";
import PropTypes from "prop-types";
import { Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import {
  PROJECT_DATE,
  VISIBILITY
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
      position: "absolute",
    },
    contentGroup: {
      maxHeight: "170px",
      overflowY: "auto",
    },
    dateStyles: {
      backgroundColor: "white",
      padding: "10px",
    },
    visibilityButtonsGroup: {
      display: "flex",
      gap: "10px",
      marginTop: "20px",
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
              id={t("Visibility")}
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
                <Close iconSize="XS" onClick={() => onVisibilityCancelHandler()} />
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
                  <HvButton id="edit-filter-visibility-clear" category="secondary" onClick={onVisibilityClearHandler}>
                    {t("Clear")}
                  </HvButton>
                  <HvButton id="edit-filter-visibility-apply" onClick={onVisibilityApplyHandler}>
                    {t("ApplyFilter")}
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
                <HvButton id="edit-filter-date-clear" category="secondary" onClick={onDateClearHandler}>
                  {t("Clear")}
                </HvButton>
                {startDatePlaceHolder && endDatePlaceHolder ? (
                  <HvButton id="edit-filter-date-apply" category="primary" onClick={onDateApplyHandler}>
                    {t("ApplyFilter")}
                  </HvButton>
                ) : (
                  <HvButton
                    id="edit-filter-date-apply"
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

FilterDisplayView.propTypes = {
  data: PropTypes.shape({
    visibility:PropTypes.array
  }),
  selectedFilter: PropTypes.string,
  filterGroupOpen: PropTypes.bool
};

export { FilterDisplayView };
