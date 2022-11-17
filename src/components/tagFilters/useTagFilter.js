import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STATE } from "../../core/services/dataService/tags/queries";
import { GET_PROJECT_MEMBER_ID } from "../../core/services/dataService/role/queries";
import { GET_TAG_LIST } from '../../core/services/dataService/tags/queries';
import { GET_STUDIES_TAG_LIST } from "../../core/services/dataService/tags/queries";
import { FILTER_SELECTION_LIST, VALID, INVALID, TAGS_CONTAINER } from "../../core/constants";


import { queryByRole } from "@testing-library/react";


// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useTagFilter = () => {
	const { loading: usersLoading, error: usersError, data: usersData } = useQuery(GET_PROJECT_MEMBER_ID, {
		variables:
		{
			"objects":
			{
				"role_type": "Project"
			}
		}
	})
	const { loading: loadingState, error: errorState, data: stateData } = useQuery(GET_ALL_STATE);
	const { loading: projectsTagLoading, error: projectsTagError, data: ProjectsTagData } = useQuery(GET_TAG_LIST)
	const { loading: studiesTagLoading, error: studiesTagError, data: studiesTagData } = useQuery(GET_STUDIES_TAG_LIST,
		{
			variables:
			{
				"object":
				{
					"study_group_id": 109
				}
			}
		}
	)

	const initialPoppersState = {
		users: false,
		state: false,
		date: false,
		tage: false
	}

	const [anchorEl, setAnchorEl] = useState(null);
	const [showContextMenu, setShowContextMenu] = useState(false)
	const [showPoppers, setShowPoppers] = useState(initialPoppersState);
	const [searchFilterData, setSearchFilterData] = useState(usersData?.search_users_for_assigned_roles);

	const [selectedTagIndex, setSelectedTagIndex] = useState(0);
	const [selectedTagName, setSelectedTagName] = useState("")

	const addButtonClick = () => {
		setShowContextMenu(!showContextMenu);
		setAnchorEl(null)
	}

	const showFilter = (event, id) => {
		const ancho = document.getElementById(id);
		setAnchorEl(ancho)
	}

	//users

	const usersClick = (event) => {
		showFilter(event, FILTER_SELECTION_LIST)
		setShowPoppers({ ...initialPoppersState, users: true })
	}

	const changeQuery = (event) => {
		const query = event.target.value;
		const filterItems = usersData?.search_users_for_assigned_roles.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
		setSearchFilterData(filterItems)
	}

	// State
	const stateClick = (event) => {
		showFilter(event, FILTER_SELECTION_LIST)
		setShowPoppers({ ...initialPoppersState, state: true })
	}

	//Date
	var ourDate = new Date();
	var pastDate = ourDate.getDate() - 7;
	ourDate.setDate(pastDate);
	const weekBeforeDate = ourDate;
	const [endDate, setEndDate] = useState(new Date())
	const [startDate, setStartDate] = useState(weekBeforeDate);
	const [dateError, setDateError] = useState(VALID)

	const dateClick = (event) => {
		showFilter(event, FILTER_SELECTION_LIST)
		setShowPoppers({ ...initialPoppersState, date: true })
	}

	const dateChange = (startValue, endValue) => {
		setStartDate(startValue)
		setEndDate(endValue)
		if (startValue > new Date() || endValue > new Date()) {
			setDateError(INVALID)
		} else {
			setDateError(VALID)
		}
	}

	const clearDate = () => {
		setStartDate(weekBeforeDate)
		setEndDate(new Date())
		setDateError(VALID)
	}
	// tags
	const tagItemsClick = (event, index, tagName) => {
		showFilter(event, TAGS_CONTAINER)
		setSelectedTagIndex(index)
		setShowPoppers({ ...initialPoppersState, tags: true })
		setSelectedTagName(tagName)
	}

	return {
		usersData,
		stateData,
		ProjectsTagData,
		studiesTagData,
		anchorEl,
		setAnchorEl,
		showContextMenu,
		showPoppers,
		searchFilterData,
		selectedTagIndex,
		addButtonClick,
		usersClick,
		changeQuery,
		stateClick,
		dateClick,
		startDate,
		endDate,
		dateError,
		dateChange,
		clearDate,
		tagItemsClick,
		selectedTagName
	}
};


export default useTagFilter;