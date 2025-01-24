import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import {
  HvButton,
  HvStack,
  HvCheckBox,
} from "@hitachivantara/uikit-react-core";
import useVisibilityPoppers from "./useVisibilityPoppers";
import { css } from "@emotion/css";

const styles = {
  buttonsGroup: css({
    display: "flex",
    gap: "10px",
    marginTop: "20px",
    flexDirection: "row",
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
const VisibilityPoppersView = ({
  setShowContextMenu,
  applyFilterData,
  setApplyFilterData,
  setAnchorEl,
  setApplyHandler,
  setFilterGroupOpen
}) => {
  const { t } = useTranslation();
  const pageStyles = styles;
  const {
    applyVisibilityHandler,
    visibilityClearFilter,
    selectedVisibilityData,
    handleCheckBoxClick
  } = useVisibilityPoppers({
    applyFilterData,
    setFilterGroupOpen,
    setApplyHandler,
  });

  return (
    <> 
      <div>{selectedVisibilityData?.map((item) => (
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
      }</div>
      <HvStack className={pageStyles.buttonsGroup}>
        <HvButton id="filter-visibility-clear" variant="secondarySubtle" onClick={visibilityClearFilter}>
          {t("Buttons.Clear")}
        </HvButton>
        <HvButton
          id="filter-visibility-apply"
          variant="primary"
          onClick={() =>
            applyVisibilityHandler(
              setShowContextMenu,
              applyFilterData,
              setApplyFilterData,
              setAnchorEl
            )
          }
        >
          {t("Buttons.ApplyFilter")}
        </HvButton>
      </HvStack>
    </>
  );
};

VisibilityPoppersView.propTypes = {
  setFilterGroupOpen: PropTypes.func,
  setApplyHandler: PropTypes.func,
  setAnchorEl: PropTypes.func,
  setApplyFilterData: PropTypes.func,
  applyFilterData: PropTypes.object,
  setShowContextMenu: PropTypes.func,
};

export { VisibilityPoppersView };
