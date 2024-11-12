import React from "react";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";
import {
  HvGrid,
  HvButton,
  HvStack,
  HvSelectionList,
  HvListItem,
  HvBaseDropdown,
  theme
} from "@hitachivantara/uikit-react-core";
import { Add, Close } from "@hitachivantara/uikit-react-icons";
import PopperComponent from "./TagsPoppers";
import useFilter from "./useFilter";
import { DatePopperView } from "./components/datePopper/DatePoppersView";
import { FilterDisplayView } from "./components/filterDisplay/FilterDisplayView";
import {
  FILTER_SELECTION_LIST,
  DATE,
  DROPDOWN_MENU,
  VISIBILITY
} from "@core/constants";
import { VisibilityPoppersView } from "./components/visibilityPopper/VisibilityPoppersView";
import { css } from '@emotion/css';

function TagFilters(props) {
  const {
    showPoppers,
    anchorEl,
    setAnchorEl,
    dateClick,
    setShowContextMenu,
    clearAllFilter,
    toggleContextMenu,
    applyHandler,
    setApplyHandler,
    filterGroupOpen,
    setFilterGroupOpen,
    selectedFilter,
    setSelectedFilter,
    visibilityFilterClick
  } = useFilter();
  const { t } = useTranslation();
  const elementDetails = document
    .getElementById(DROPDOWN_MENU)
    ?.getBoundingClientRect();

  const styles = {
    filterContainer: css({
      position: "absolute",
      left: `${elementDetails ? `${elementDetails?.left - 30}px` : "0px"}`,
      width: "max-content",
      margin: "0px",
      padding: "0px",
      display: "flex",
      gap: "5px",
      zIndex: "999",
    }),
    selectionList: css({
      backgroundColor: theme.colors.base1,
      padding: "10px 10px 0px 15px",
      border: "none",
    }),
    tagContent: css({
      padding: "10px",
      fontSize: "14px",
      marginTop: "10px",
      marginRight: "10px",
      borderTop: `1px solid ${theme.colors.atmo3}`,
    }),
    tagList: css({
      maxHeight: "120px",
      overflowY: "auto",
      paddingRight: "10px",
      border: "none",
      transition: 0,
      outline: "none",
    }),
    container: css({
      marginTop: 8,
      backgroundColor: theme.colors.primary_20, 
      padding: "10px 0px 10px 10px",
      display: "flex",
      justifyContent: "space-between",
      marginLeft: 0
    }),
    clearAllContainer: css({
      display: "flex",
      justifyContent: "flex-end",
    }),
    formContainer: css({
      position: "relative",
      width: "max-content",
      padding: "0",
    }),
    filterDisplay: css({
      display: "flex",
      overflow: "hidden",
    }),
    listStyles: css({
      maxHeight: "200px",
      overFlow: "hidden",
    }),
    hidingSelection: css({
      "& .HvBaseDropdown-selection": {
        height: "32px",
        width: "32px",
        padding: "0px"
      },
    }),
    hidingMembers: css({
      display: "none",
    }),
    filterRow: css({
      height: '32px',
      paddingTop: "0px",
      paddingLeft: "0px"
    }),
    AddButton: css({
      marginLeft: -19,
    })
  };

  const styling = styles;
  const filterDataArray = Object.entries(props.applyFilterData).map((entry) => {
    return { [entry[0]]: entry[1] };
  });

  const popperDisplay = () => {
    if (showPoppers.visibility) {
      return (
        <VisibilityPoppersView
          setShowContextMenu={setShowContextMenu}
          setAnchorEl={setAnchorEl}
          applyFilterData={props.applyFilterData}
          setApplyFilterData={props.setApplyFilterData}
          setApplyHandler={setApplyHandler}
          setFilterGroupOpen={setFilterGroupOpen}
        />
      );
    } if (showPoppers.date) {
      return (
        <DatePopperView
          setShowContextMenu={setShowContextMenu}
          setAnchorEl={setAnchorEl}
          applyFilterData={props.applyFilterData}
          setApplyFilterData={props.setApplyFilterData}
          setApplyHandler={setApplyHandler}
          setFilterGroupOpen={setFilterGroupOpen}
        />
      );
    }
  };

  return (
    <HvGrid className={styling.container}>
      <HvGrid xs={11} className={styling.filterRow}>
        <HvStack direction="row">
          <HvGrid className={styling.filterDisplay}>
            {filterDataArray.map((data, index) => (
              <FilterDisplayView
                key={index}
                data={data}
                applyFilterData={props.applyFilterData}
                setApplyFilterData={props.setApplyFilterData}
                setFilterGroupOpen={setFilterGroupOpen}
                filterGroupOpen={filterGroupOpen}
                selectedFilter={selectedFilter}
                setSelectedFilter={setSelectedFilter}
              />
            ))}
          </HvGrid>
          <HvGrid className={styling.AddButton} id="Filter">
            <HvBaseDropdown
              id={"add-filter"}
              adornment={<Add />}
              onToggle={toggleContextMenu}
              className={styling.hidingSelection}
              variableWidth
              expanded={applyHandler}
            >
              <HvSelectionList
                className={styling.selectionList}
                id={FILTER_SELECTION_LIST}
              > 
                <HvListItem
                  id={"visibility"}
                  value={VISIBILITY}
                  onClick={(event) => {
                    visibilityFilterClick(event);
                  }}
                >
                  {t("Visibility")}
                </HvListItem>
                <HvListItem
                  id={"datefilter"}
                  value={DATE}
                  onClick={(event) => {
                    dateClick(event);
                  }}
                >
                  {t("DateFilter")}
                </HvListItem>
              </HvSelectionList>
              <PopperComponent anchorEl={anchorEl}>
                {popperDisplay()}
              </PopperComponent>
            </HvBaseDropdown>
          </HvGrid>
        </HvStack>
      </HvGrid>
      <HvGrid item xs={1} className={styling.clearAllContainer}>
        {props.displayClearAll ? (
          <HvButton
            variant="secondaryGhost"
            id= {"clear-all-btn"}
            onClick={() => clearAllFilter(props.setApplyFilterData)}
            startIcon={<Close />}
          >
            {t("ClearAll")}
          </HvButton>
        ) : (
          ""
        )}
      </HvGrid>
    </HvGrid>
  );
}

TagFilters.propTypes = {
  setApplyFilterData: PropTypes.func,
  applyFilterData:  PropTypes.object
};

TagFilters.defaultProps = {};

export default React.memo(TagFilters);
