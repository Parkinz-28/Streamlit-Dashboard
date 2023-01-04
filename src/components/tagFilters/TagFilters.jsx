import { HvGrid, HvButton, HvPanel, HvStack, HvFormElement, HvSelectionList, HvListItem, HvTypography, HvActionBar } from '@hitachivantara/uikit-react-core'
import { Add, Close } from "@hitachivantara/uikit-react-icons";
import React from 'react';
import { makeStyles } from "@mui/styles";
import PopperComponent from './TagsPoppers';
import useTagFilter from "./useTagFilter";
import { UsersPopperView } from "./components/userPopper/UsersPopperView";
import { StatePopperView } from "./components/statePopper/StatePopperView";
import { DatePopperView } from "./components/datePopper/DatePoppersView";
import { TagPopperView } from './components/tagPopper/TagPopperView';
import { FilterDisplayView } from './components/filterDisplay/FilterDisplayView';
import { PROJECT, FILTER_SELECTION_LIST, TAGS_CONTAINER, USERS, STATE, DATE, DROPDOWN_MENU } from "./../../core/constants";
import { useTranslation } from 'react-i18next'

function TagFilters(props) {

    const {
        showPoppers,
        selectedTagIndex,
        anchorEl,
        setAnchorEl,
        addButtonClick,
        showContextMenu,
        usersClick,
        stateClick,
        dateClick,
        tagItemsClick,
        setShowContextMenu,
        selectedTagName,
        clearAllFilter } = useTagFilter();
    const { t } = useTranslation();
    const elementDetails = document.getElementById(DROPDOWN_MENU)?.getBoundingClientRect();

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
            boxShadow: `0 6px 14px ${theme.hv.palette.atmosphere.atmo3}`,
            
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
            outline: "none"
        },
        container: {
            backgroundColor: theme.hv.palette.viz.sequential.cviz2,
            padding: "10px",
            display: "flex",
            justifyContent: "space-between",
        },
        clearAllContainer: {
            display: "flex",
            justifyContent: "flex-end"
        },
        formContainer: {
            position: 'relative',
            width: "max-content",
            padding: "0"
        },
        filterDisplay: {
            display: "flex",
            overflow: "hidden"
        }
    }))

    const styling = useStyles();
    const pageName = PROJECT;
    const filterDataArray = Object.entries(props.applyFilterData).map(entry => { return { [entry[0]]: entry[1] } });

    return (
        <HvGrid container spacing={0} className={styling.container}>
            <HvGrid item xs={11}>
                <HvStack spacing={0} direction="row" >
                    <HvGrid className={styling.filterDisplay}>
                        {filterDataArray.map((data) => <FilterDisplayView data={data} applyFilterData={props.applyFilterData} setApplyFilterData={props.setApplyFilterData} />)}
                    </HvGrid>
                    <HvButton icon id={DROPDOWN_MENU} onClick={addButtonClick}><Add /></HvButton>
                </HvStack>
                {showContextMenu ? <HvFormElement className={styling.formContainer}>
                    <HvPanel className={styling.filterContainer}>
                        <HvSelectionList className={styling.selectionList} id={FILTER_SELECTION_LIST}>
                            <HvListItem className={styling.fixedListItems} value={USERS} onClick={(event) => { usersClick(event) }} >{t("UsersFilter")}</HvListItem>
                            <HvListItem className={styling.fixedListItems} value={STATE} onClick={(event) => { stateClick(event) }}>{t("StateFilter")}</HvListItem>
                            <HvListItem className={styling.fixedListItems} value={DATE} onClick={(event) => { dateClick(event) }}>{t("DateFilter")}</HvListItem>
                            {(props.projectTags?.length > 0 || props.studyTags?.length > 0) ?
                                <HvSelectionList>
                                    <HvTypography className={styling.tagContent}>Tags</HvTypography>
                                    <HvStack className={styling.tagList} id={TAGS_CONTAINER}>
                                        {props.projectTags?.length > 0 ? props.projectTags?.map((e, index) => (<HvListItem value={e.name} key={index} onClick={(event) => { tagItemsClick(event, index, e.name) }}>{e.name}</HvListItem>)) :
                                            props.studyTags?.map((e, index) => (<HvListItem value={index} key={index} onClick={(event, value) => { tagItemsClick(event, value) }}>{e.name}</HvListItem>))}
                                    </HvStack>
                                </HvSelectionList> : ""}
                        </HvSelectionList>
                        <HvStack>
                            <PopperComponent anchorEl={anchorEl} >
                                {showPoppers.users ? <UsersPopperView setShowContextMenu={setShowContextMenu} setAnchorEl={setAnchorEl} data={props.users} applyFilterData={props.applyFilterData} setApplyFilterData={props.setApplyFilterData} /> :
                                    showPoppers.state ? <StatePopperView setShowContextMenu={setShowContextMenu} pageName={pageName} setAnchorEl={setAnchorEl} data={props.states} applyFilterData={props.applyFilterData} setApplyFilterData={props.setApplyFilterData} /> :
                                        showPoppers.date ? <DatePopperView setShowContextMenu={setShowContextMenu} setAnchorEl={setAnchorEl} applyFilterData={props.applyFilterData} setApplyFilterData={props.setApplyFilterData} /> :
                                            showPoppers.tag ? <TagPopperView setShowContextMenu={setShowContextMenu} pageName={PROJECT} setAnchorEl={setAnchorEl} data={props.projectTags} applyFilterData={props.applyFilterData} setApplyFilterData={props.setApplyFilterData} tagIndex={selectedTagIndex} tagName={selectedTagName} /> : ""}
                            </PopperComponent>
                        </HvStack>
                    </HvPanel>
                </HvFormElement> : ""}
            </HvGrid>
            <HvGrid item xs={1} className={styling.clearAllContainer}>
                {props.displayClearAll ? <HvButton category="ghost" onClick={() => clearAllFilter(props.setApplyFilterData)} startIcon={<Close />}>Clear All</HvButton> : ""}
            </HvGrid>
        </HvGrid >
    )
}

export default TagFilters