import React from "react";
import { useTranslation } from "react-i18next";
import {
  HvGrid,
  HvButton,
  HvStack,
  HvSelectionList,
  HvListItem,
  HvBaseDropdown,
} from "@hitachivantara/uikit-react-core";
import { Add, Close } from "@hitachivantara/uikit-react-icons";
import { makeStyles } from "@mui/styles";

import PopperComponent from "./TagsPoppers";
import useFilter from "./useFilter";
import { UsersPopperView } from "./components/userPopper/UsersPopperView";
import { StatePopperView } from "./components/statePopper/StatePopperView";
import { DatePopperView } from "./components/datePopper/DatePoppersView";
import { FilterDisplayView } from "./components/filterDisplay/FilterDisplayView";
import { TagPopperView } from "./components/tagPopper/TagPopperView";
import {
  PROJECT,
  FILTER_SELECTION_LIST,
  TAGS_CONTAINER,
  USERS,
  STATE,
  DATE,
  DROPDOWN_MENU,
} from "@core/constants";
import { SHOW_TAGS } from "@core/config";

function TagFilters(props) {
  const {
    showPoppers,
    selectedTagIndex,
    anchorEl,
    setAnchorEl,
    usersClick,
    stateClick,
    dateClick,
    tagItemsClick,
    setShowContextMenu,
    selectedTagName,
    clearAllFilter,
    toggleContextMenu,
    applyHandler,
    setApplyHandler,
    filterGroupOpen,
    setFilterGroupOpen,
    tagsTextClick,
    selectedFilter,
    setSelectedFilter,
  } = useFilter();
  const { t } = useTranslation();
  const elementDetails = document
    .getElementById(DROPDOWN_MENU)
    ?.getBoundingClientRect();

  const useStyles = makeStyles((theme) => ({
    filterContainer: {
      position: "absolute",
      left: `${elementDetails ? `${elementDetails?.left - 30}px` : "0px"}`,
      width: "max-content",
      margin: "0px",
      padding: "0px",
      display: "flex",
      gap: "5px",
      zIndex: "999",
    },
    selectionList: {
      backgroundColor: theme.hv.palette.base.base1,
      padding: "10px 10px 0px 15px",
      border: "none",
    },
    tagContent: {
      padding: "10px",
      fontSize: "14px",
      marginTop: "10px",
      marginRight: "10px",
      borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
    },
    tagList: {
      maxHeight: "120px",
      overflowY: "auto",
      paddingRight: "10px",
      border: "none",
      transition: 0,
      outline: "none",
    },
    container: {
      marginTop: 8,
      backgroundColor: theme.hv.palette.viz.sequential.cviz2,
      padding: "10px 0px 10px 10px",
      display: "flex",
      justifyContent: "space-between",
      marginLeft: 0
    },
    clearAllContainer: {
      display: "flex",
      justifyContent: "flex-end",
    },
    formContainer: {
      position: "relative",
      width: "max-content",
      padding: "0",
    },
    filterDisplay: {
      display: "flex",
      overflow: "hidden",
    },
    listStyles: {
      maxHeight: "200px",
      overFlow: "hidden",
    },
    hidingSelection: {
      "& .HvBaseDropdown-selection": {
        display: "none",
      },
    },
    hidingMembers: {
      display: "none",
    },
    filterRow: {
      height: '32px',
      paddingTop: "0px",
      paddingLeft: "0px"
    },
    AddButton: {
      marginLeft: -19,
    }
  }));

  const styling = useStyles();
  const filterDataArray = Object.entries(props.applyFilterData).map((entry) => {
    return { [entry[0]]: entry[1] };
  });

  const tagsDisplay = () => {
    if (props.projectTags.length > 0) {
      return (
        <HvStack className={styling.tagList} id={TAGS_CONTAINER}>
          <HvListItem onClick={(event) => tagsTextClick(event)}>
            {t("Tags")}
          </HvListItem>
          {props.projectTags?.map((e, index) => (
            <HvListItem
              value={e.name}
              key={index}
              onClick={(event) => {
                tagItemsClick(event, index, e.name);
              }}
            >
              {e.name}
            </HvListItem>
          ))}
        </HvStack>
      );
    } else if (props.studyTags.length > 0) {
      return (
        <HvStack className={styling.tagList} id={TAGS_CONTAINER}>
          <HvListItem onClick={(event) => tagsTextClick(event)}>
            {t("Tags")}
          </HvListItem>
          {props.studyTags?.map((e, index) => (
            <HvListItem
              value={e.name}
              key={index}
              onClick={(event) => {
                tagItemsClick(event, index, e.name);
              }}
            >
              {e.name}
            </HvListItem>
          ))}
        </HvStack>
      );
    } else return <></>;
  };

  const popperDisplay = () => {
    if (showPoppers.users) {
      return (
        <UsersPopperView
          setShowContextMenu={setShowContextMenu}
          setAnchorEl={setAnchorEl}
          data={props.users}
          applyFilterData={props.applyFilterData}
          setApplyFilterData={props.setApplyFilterData}
          setApplyHandler={setApplyHandler}
          setFilterGroupOpen={setFilterGroupOpen}
        />
      );
    } else if (showPoppers.state) {
      return (
        <StatePopperView
          setShowContextMenu={setShowContextMenu}
          setAnchorEl={setAnchorEl}
          data={props.states}
          applyFilterData={props.applyFilterData}
          setApplyFilterData={props.setApplyFilterData}
          setApplyHandler={setApplyHandler}
          setFilterGroupOpen={setFilterGroupOpen}
        />
      );
    } else if (showPoppers.date) {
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
    } else if (showPoppers.tag) {
      return (
        <TagPopperView
          setShowContextMenu={setShowContextMenu}
          pageName={PROJECT}
          setAnchorEl={setAnchorEl}
          data={props.projectTags}
          applyFilterData={props.applyFilterData}
          setApplyFilterData={props.setApplyFilterData}
          tagIndex={selectedTagIndex}
          tagName={selectedTagName}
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
          <HvGrid className={styling.AddButton}>
            <HvBaseDropdown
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
                  value={USERS}
                  className={styling.hidingMembers}
                  onClick={(event) => {
                    usersClick(event);
                  }}
                >
                  {t("UsersFilter")}
                </HvListItem>
                <HvListItem
                  value={STATE}
                  onClick={(event) => {
                    stateClick(event);
                  }}
                >
                  {t("StateFilter")}
                </HvListItem>
                <HvListItem
                  value={DATE}
                  onClick={(event) => {
                    dateClick(event);
                  }}
                >
                  {t("DateFilter")}
                </HvListItem>
                {SHOW_TAGS ? tagsDisplay() : <></>}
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
            category="ghost"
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

export default React.memo(TagFilters);
