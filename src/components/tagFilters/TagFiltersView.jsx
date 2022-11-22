import React from "react";
import { makeStyles } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import useTagFilter from "./useTagFilter";
import PopperComponent, { StatePopper, UsersPopper, TagsPopper, DatePopper } from "./TagsPoppers"
import { PROJECT, FILTER_SELECTION_LIST, TAGS_CONTAINER, USERS, STATE, DATE, ROLE_ACCESS_STUDY } from "./../../core/constants";

import {
  HvButton,
  HvContainer,
  HvGrid,
  HvSelectionList,
  HvListItem,
  HvTypography,
  HvPanel,
  HvStack,
} from "@hitachivantara/uikit-react-core";
import { Add } from "@hitachivantara/uikit-react-icons";

const useStyles = makeStyles((theme) => ({
  rightBase: { display: 'flex', justifyContent: 'flex-end' },
  topPadding: { padding: "1% 1%" },
  buttonMargin: { marginRight: '2.5%' },
  selectionList: {
    backgroundColor: theme.hv.palette.base.base1,
    padding: "10px 0px 10px 15px",
  },
  tagFilterContainer: {
    position: "relative"
  },
  filterContainer: {
    position: "absolute",
    buttom: "0px",
    left: "0px",
    width: "max-content",
    margin: "0px",
    padding: "0px",
    display: "flex",
    gap : "5px"
  },
  fixedListItems : {
    minWidth : "150px",
    marginRight : "10px"
  },
  listItems: {
    minWidth: "150px",
  },
  addIcon: {
    marginTop: "10px",
    border: `1px solid ${theme.hv.palette.support.supp5}`
  },
  tagContent: {
    padding: "10px",
    fontSize: "14px",
    marginTop: "10px",
    marginRight: "10px",
    borderTop: `1px solid ${theme.hv.palette.atmosphere.atmo3}`,
  },
  tagList: {
    maxHeight: "200px",
    overflowY: "auto",
    paddingRight: "10px"
  },
  selectedTags: {
    backgroundColor: theme.hv.palette.atmosphere.atmo3
  }
}));

function TagFiltersView({ selectedTagName, setSelectedTagName, applyFilterData, setApplyFilterData, pageName }) {
  const { showPoppers, selectedTagIndex, anchorEl, setAnchorEl, addButtonClick, showContextMenu, usersClick, stateClick,
    dateClick, tagItemsClick, usersData, stateData, ProjectsTagData, studiesTagData, setShowContextMenu } = useTagFilter();
  const { t } = useTranslation();
  const styling = useStyles();

  return (
    <HvContainer >
      <HvGrid className={styling.tagFilterContainer} >
        <HvButton  onClick={addButtonClick} icon><Add /></HvButton>
        <HvPanel className={styling.filterContainer} >
          {showContextMenu && <HvSelectionList id={FILTER_SELECTION_LIST} className={styling.selectionList} >

            {pageName === PROJECT ? <HvListItem className={styling.fixedListItems} onClick={(event) => { usersClick(event); setSelectedTagName(null) }} value={USERS}> {t('Users')}  </HvListItem> : <></>}

            <HvListItem className={ styling.fixedListItems} onClick={(event) => { stateClick(event); setSelectedTagName(null) }} value={STATE}> {t('State')}</HvListItem>

            {pageName === PROJECT ? <HvListItem className={styling.fixedListItems} onClick={(event) => { dateClick(event); setSelectedTagName(null) }} value={DATE}> {t('Date')} </HvListItem> : <></>}

            {(pageName === PROJECT && ProjectsTagData?.view_project_tags?.length > 0) ? <HvTypography className={styling.tagContent} > {t('Tags')}</HvTypography> :
              (pageName === ROLE_ACCESS_STUDY && studiesTagData?.search_study_resources_tag?.length > 0) ? <HvTypography className={styling.tagContent} > {t('Tags')}</HvTypography> : <></>}

            {<HvStack id={TAGS_CONTAINER} className={styling.tagList} >

              {(pageName === PROJECT && ProjectsTagData?.view_project_tags?.length > 0) && ProjectsTagData?.view_project_tags?.map((item, index) => (
                <HvListItem onClick={(event) => { tagItemsClick(event, index, item.name); setSelectedTagName(item.name) }} value={item.name} key={index}
                  className={`${styling.listItems} ${item.name === selectedTagName ? styling.selectedTags : ""} `} > {item.name}</HvListItem>
              ))}
              {(pageName === ROLE_ACCESS_STUDY && studiesTagData?.search_study_resources_tag?.length > 0) && studiesTagData?.search_study_resources_tag?.map((item, index) => (
                <HvListItem onClick={(event) => { tagItemsClick(event, index, item.name); setSelectedTagName(item.name) }} value={item.name} key={index}
                  className={`${styling.listItems} ${item.name === selectedTagName ? styling.selectedTags : ""} `} > {item.name}</HvListItem>
              ))}

            </HvStack>}
          </HvSelectionList>
          }

          <HvStack>
            {(showPoppers.users && usersData) &&
              <PopperComponent anchorEl={anchorEl} >
                <UsersPopper setShowContextMenu = {setShowContextMenu} applyFilterData={applyFilterData} setApplyFilterData={setApplyFilterData} setAnchorEl={setAnchorEl} />
              </PopperComponent>}

            {(showPoppers.state && stateData) &&
              <PopperComponent anchorEl={anchorEl} >
                <StatePopper setShowContextMenu = {setShowContextMenu} pageName={pageName} applyFilterData={applyFilterData} setApplyFilterData={setApplyFilterData} setAnchorEl={setAnchorEl} />
              </PopperComponent>}

            {showPoppers.date && <PopperComponent anchorEl={anchorEl} >
              <DatePopper setShowContextMenu = {setShowContextMenu} applyFilterData={applyFilterData} setApplyFilterData={setApplyFilterData} setAnchorEl={setAnchorEl} />
            </PopperComponent>}

            {(showPoppers.tags && ProjectsTagData) &&
              <PopperComponent anchorEl={anchorEl} >
                <TagsPopper setShowContextMenu = {setShowContextMenu} checkTags={applyFilterData?.[`${pageName}Tags`]?.[selectedTagName]} applyFilterData={applyFilterData}
                  setApplyFilterData={setApplyFilterData} selectedTagName={selectedTagName} pageName={PROJECT} tagIndex={selectedTagIndex} setAnchorEl={setAnchorEl} />
              </PopperComponent>}
          </HvStack>
        </HvPanel>
      </HvGrid>
    </HvContainer>

  );
};

export default TagFiltersView;