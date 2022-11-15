import React from "react";
import { makeStyles } from "@mui/styles";
// import { defaultAppStyles } from "../../core/themes/defaultAppStyles";
import { useTranslation } from 'react-i18next';
// import PropTypes from "prop-types";
import useTagFilter from "./useTagFilter";
import PopperComponent, { StatePopper, UsersPopper, TagsPopper, DatePopper } from "./TagsPoppers"
import {
  HvButton,
  HvContainer,
  HvGrid,
  HvInput,
  HvMultiButton,
  HvSelectionList,
  HvListItem,
  HvTypography,
} from "@hitachivantara/uikit-react-core";
import { Cards, Filters, List, Add } from "@hitachivantara/uikit-react-icons";
import { projectListDisplayType } from "../../core/enums";
import { use } from "i18next";

const useStyles = makeStyles((theme) => ({
  rightBase: { display: 'flex', justifyContent: 'flex-end' },
  topPadding: { padding: "1% 1%" },
  buttonMargin: { marginRight: '2.5%' },
  selectionList: {
    backgroundColor: theme.hv.palette.base.base1,
    padding: "10px 0px 10px 15px"
  },
  tagFilterContainer: {
    position : "relative"
  },
  filterContainer: {
    position : "absolute",
    buttom : "0px",
    left : "0px",
    width: "max-content",
    margin: "0px",
    padding: "0px 0px",
    display: "flex",
    gap: "5px",
  },
  listItems: {
    width: "150px"
  },
  addIcon: {
    marginTop: "10px",
    border: `1px solid ${theme.hv.palette.support.supp5}`
  },
  tagContent: {
    padding: "10px",
    fontSize: "14px",
    marginTop: "10px",
    marginRight: "20px",
    borderTop: `1px solid ${theme.hv.palette.support.supp5}`,
  },
  tagList: {
    maxHeight: "200px",
    overflowY: "auto",
    paddingRight: "10px"
  }
}));


function TagFiltersView() {
  const { listOfProjects, projectDisplayType, onProjectDisplayTypeChange, showPoppers, selectedTagIndex,
    anchorEl, setAnchorEl, addButtonClick, showContextMenu, pageLocation, usersClick, stateClick, dateClick, tagItemsClick,
    usersData, stateData, ProjectsTagData, studiesTagData } = useTagFilter();
  const { t } = useTranslation();
  const styling = useStyles();
  return (
    <HvContainer>
      <HvGrid item lg={12}>
        <HvGrid className={styling.tagFilterContainer} >
        <HvButton onClick={addButtonClick} icon><Add /></HvButton>
          {/* <Add className={styling.addIcon} onClick={addButtonClick} /> */}
        <HvContainer className={styling.filterContainer} >
          {showContextMenu && <HvSelectionList id="filterSelectionList" className={styling.selectionList} >
            {pageLocation === "project" ? <HvListItem className={styling.listItems} onClick={(event) => usersClick(event)} value="Users"> {t('Users')}  </HvListItem> : <></>}
            <HvListItem className={styling.listItems} onClick={(event) => stateClick(event)} value="State"> {t('StateTag')}</HvListItem>
            {pageLocation === "project" ? <HvListItem className={styling.listItems} onClick={(event) => dateClick(event)} value="Date"> {t('Date')} </HvListItem> : <></>}
            {(pageLocation === 'project' && ProjectsTagData?.view_project_tags.length > 0) ? <HvTypography className={styling.tagContent} > {t('Tags')}</HvTypography> :
                (studiesTagData?.search_study_resources_tag.length > 0) ? <HvTypography className={styling.tagContent} > {t('Tags')}</HvTypography> : <></>}
            {ProjectsTagData && <HvGrid id="tagsContainer" className={styling.tagList} >
              {pageLocation === "project" ? ProjectsTagData?.view_project_tags.map((item, index) => (
                <HvListItem onClick={(event) => tagItemsClick(event, index, item.name)} className={styling.listItems} value={item.name} key={index} > {item.name}</HvListItem>
              )) : studiesTagData?.search_study_resources_tag?.map((item, index) => (
                <HvListItem onClick={(event) => tagItemsClick(event, index, item.name)} className={styling.listItems} value={item.name} key={index} > {item.name}</HvListItem>
              ))}
            </HvGrid>}
          </HvSelectionList>
          }

          {(showPoppers.users && usersData) &&
            <PopperComponent anchorEl={anchorEl} >
              <UsersPopper filterData={usersData} setAnchorEl={setAnchorEl} />
            </PopperComponent>}

          {(showPoppers.state && stateData) &&
            <PopperComponent anchorEl={anchorEl} >
              <StatePopper setAnchorEl={setAnchorEl} />
            </PopperComponent>}

          {showPoppers.date && <PopperComponent anchorEl={anchorEl} >
            <DatePopper setAnchorEl={setAnchorEl} />
          </PopperComponent>}

          {(showPoppers.tags && ProjectsTagData) &&
            <PopperComponent anchorEl={anchorEl} >
              <TagsPopper tagIndex={selectedTagIndex} setAnchorEl={setAnchorEl} />
            </PopperComponent>}

        </HvContainer>
        </HvGrid>
      </HvGrid>
    </HvContainer>

  );
};

export default TagFiltersView;