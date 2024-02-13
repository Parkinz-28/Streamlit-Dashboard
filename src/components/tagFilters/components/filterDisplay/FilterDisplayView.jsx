import {
  HvButton,
  HvGrid,
  HvPanel,
  HvList,
  HvBaseDropdown,
  HvDatePicker,
} from "@hitachivantara/uikit-react-core";
import { Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

import {
  PROJECT_DISPLAY_USERS,
  PROJECT_STATES,
  PROJECT_DATE,
  PROJECT_TAGS,
} from "@core/constants";

import useFilterDisplay from "./useFilterDisplay";
import { v4 as uuidv4 } from 'uuid';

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
    userPlaceHolder,
    statePlaceHolder,
    startDatePlaceHolder,
    endDatePlaceHolder,
    tagPlaceHolder,
    filterGroupOpen,
    handleToggle,
    filterChangeHandler,
    onUserClearHandler,
    onUserApplyHandler,
    onUserCancelHandler,
    onStateClearHandler,
    onStateApplyHandler,
    onStateCancelHandler,
    formatData,
    onDateCancelHandler,
    dateChange,
    dateError,
    onDateClearHandler,
    onDateApplyHandler,
    onTagCancelHandler,
    tagIndex,
    onTagClearHandler,
    onTagApplyHandler,
  } = useFilterDisplay(props);
  const uid = uuidv4();

  let tagValues = Object.entries(props.applyFilterData.ProjectTags).map(
    (entry) => {
      return { [entry[0]]: entry[1] };
    }
  );

  const isAllCheckboxClicked = statePlaceHolder?.length && statePlaceHolder?.find((e) => e?.selected === true);

  return (
    <>
      {Object.keys(props.data).join("") === PROJECT_DISPLAY_USERS ? (
        props.data.users.length !== 0 &&
        props.data.users.filter((val) => val.selected === true).length > 0 ? (
          <HvBaseDropdown
            placeholder={`${t("UsersFilter")} | ${
              props.data?.users.filter((val) => val.selected === true).length >
              1
                ? `${
                    props.data.users.filter((val) => val.selected === true)[0]
                      .name
                  } (+${
                    props.data?.users.filter((val) => val.selected === true)
                      .length - 1
                  })`
                : props.data?.users.filter((val) => val.selected === true)[0]
                    .name
            }`}
            role="combobox"
            variableWidth
            expanded={
              props.filterGroupOpen &&
              props.selectedFilter === PROJECT_DISPLAY_USERS
            }
            onToggle={(evt, open) => {
              handleToggle(evt, open, PROJECT_DISPLAY_USERS);
            }}
            className={containerStyles.dropDownStyles}
            adornment={
              <Close iconSize="XS" onClick={() => onUserCancelHandler()} />
            }
          >
            <HvPanel className={containerStyles.tagList}>
              <HvGrid className={containerStyles.contentGroup}>
                <HvList
                  multiSelect
                  useSelector
                  maxContent
                  selectable
                  values={userPlaceHolder}
                  key = {uid}
                  onChange={(evt) => {
                    filterChangeHandler(evt);
                  }}
                ></HvList>
              </HvGrid>
              <HvGrid className={containerStyles.buttonsGroup}>
                <HvButton category="secondary" onClick={onUserClearHandler}>
                  {t("Clear")}
                </HvButton>
                <HvButton onClick={onUserApplyHandler}>
                  {t("ApplyFilter")}
                </HvButton>
              </HvGrid>
            </HvPanel>
          </HvBaseDropdown>
        ) : (
          ""
        )
      ) : (
        ""
      )}
      {Object.keys(props.data).join("") === PROJECT_STATES ? (
        props.data.states.length !== 0 &&
        props.data.states.filter((val) => val.selected === true).length > 0 ? (
          <HvBaseDropdown
            id={t("StateFilter")}
            placeholder={`${t("StateFilter")} | ${
              props.data?.states.filter((val) => val.selected === true).length >
              1
                ? `${
                    props.data.states.filter((val) => val.selected === true)[0]
                      .description
                  } (+${
                    props.data?.states.filter((val) => val.selected === true)
                      .length - 1
                  })`
                : props.data?.states.filter((val) => val.selected === true)[0]
                    .description
            }`}
            role="combobox"
            variableWidth
            expanded={
              props.filterGroupOpen && props.selectedFilter === PROJECT_STATES
            }
            onToggle={(evt, open) => {
              handleToggle(evt, open, PROJECT_STATES);
            }}
            className={containerStyles.dropDownStyles}
            adornment={
              <Close iconSize="XS" onClick={() => onStateCancelHandler()} />
            }
          >
            <HvPanel className={containerStyles.tagList}>
              <HvGrid className={containerStyles.contentGroup}>
                <HvList
                  multiSelect
                  useSelector
                  selectable
                  values={statePlaceHolder}
                  key = {uid}
                  onChange={(evt) => {
                    filterChangeHandler(evt);
                  }}
                ></HvList>
              </HvGrid>
              <HvGrid className={containerStyles.buttonsGroup}>
                <HvButton category="secondary" onClick={onStateClearHandler}>
                  {t("Clear")}
                </HvButton>
                <HvButton disabled={!isAllCheckboxClicked} onClick={onStateApplyHandler}>
                  {t("ApplyFilter")}
                </HvButton>
              </HvGrid>
            </HvPanel>
          </HvBaseDropdown>
        ) : (
          ""
        )
      ) : (
        ""
      )}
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
      {Object.keys(props.data).join("") === PROJECT_TAGS
        ? Object.keys(props.data.ProjectTags).length !== 0
          ? tagValues.map(
              (e, index) =>
                Object.values(e)[0].filter((e) => e.selected === true).length >
                  0 && (
                  <HvBaseDropdown
                    placeholder={`${Object.keys(e)} | ${
                      Object.values(e)[0].filter((e) => e.selected === true)
                        .length > 1
                        ? `${
                            Object.values(e)[0].filter(
                              (e) => e.selected === true
                            )[0].label
                          } (+${
                            Object.values(e)[0].filter(
                              (e) => e.selected === true
                            ).length - 1
                          })`
                        : Object.values(e)[0].filter(
                            (e) => e.selected === true
                          )[0].label
                    }`}
                    adornment={
                      <Close
                        iconSize="XS"
                        onClick={() => onTagCancelHandler(Object.keys(e))}
                      />
                    }
                    className={containerStyles.dropDownTagStyles}
                    role="combobox"
                    variableWidth
                    expanded={props.filterGroupOpen && index === tagIndex}
                    onToggle={(evt) =>
                      handleToggle(evt, !filterGroupOpen, Object.keys(e), index)
                    }
                  >
                    <HvPanel className={containerStyles.tagList}>
                      <HvGrid className={containerStyles.contentGroup}>
                        <HvList
                          multiSelect
                          useSelector
                          selectable
                          values={tagPlaceHolder}
                          key = {uid}
                          onChange={(evt) => {
                            filterChangeHandler(evt);
                          }}
                        ></HvList>
                      </HvGrid>
                      <HvGrid className={containerStyles.buttonsGroup}>
                        <HvButton
                          category="secondary"
                          key={Object.keys(e)}
                          onClick={() => onTagClearHandler(Object.keys(e))}
                        >
                          {t("Clear")}
                        </HvButton>
                        <HvButton
                          onClick={() => onTagApplyHandler(Object.keys(e))}
                        >
                          {t("ApplyFilter")}
                        </HvButton>
                      </HvGrid>
                    </HvPanel>
                  </HvBaseDropdown>
                )
            )
          : ""
        : ""}
    </>
  );
}

FilterDisplayView.propTypes = {};

export { FilterDisplayView };
