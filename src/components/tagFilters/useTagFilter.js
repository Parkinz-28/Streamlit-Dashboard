import { useState } from "react";
import { useQuery } from "@apollo/client";
import { projectListDisplayType } from "../../core/enums";
import { useLocation } from "react-router-dom";

import { GET_ALL_STATE } from "../../core/services/dataService/tags/queries";
import { GET_PROJECT_MEMBER_ID } from "../../core/services/dataService/role/queries";
import { GET_TAG_LIST } from '../../core/services/dataService/tags/queries';
import { GET_STUDIES_TAG_LIST } from "../../core/services/dataService/tags/queries";

import { queryByRole } from "@testing-library/react";

import { useSelector, useDispatch } from 'react-redux';
// import { increase, decrease } from "./projectManagementModel";
// import { increment, decrement } from "./projectManagementSlice";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useTagFilter = () => {
	const location = useLocation();
	const pageLocation = location.pathname.replace('/', "")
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

	const [projectDisplayType, setProjectDisplayType] = useState(projectListDisplayType.Grid);
	const [listOfProjects, setListOfProjects] = useState([]);
	const [anchorEl, setAnchorEl] = useState(null);
	const [showContextMenu, setShowContextMenu] = useState(false)
	const [showPoppers, setShowPoppers] = useState(initialPoppersState);
	const [searchFilterData, setSearchFilterData] = useState(usersData?.search_users_for_assigned_roles);
	const [userCheckValues, setUserCheckValues] = useState([])
	const [stateCheckBoxValues, setStateCheckBoxValues] = useState([])
	const [tagsCheckboxValues, setTagsCheckboxValues] = useState([]);
	const [selectedTagIndex, setSelectedTagIndex] = useState(0);
	const [selectedTagName, setSelectedTagName] = useState("")
	const [applyFilterData, setApplyFilterData] = useState(0)

	//redux
	// const count = useSelector((state) => state.projectManagement.value)
	const dispatch = useDispatch();

	const onClickPlus = () => {
		// dispatch(increment(increase(count.counterValue)));
	};

	const onClickMinus = () => {
		// dispatch(decrement(decrease(count.counterValue)));
	};

	// projectManagement

	const onProjectDisplayTypeChange = (displayType) => {
		setProjectDisplayType(displayType);
	};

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
		showFilter(event, "filterSelectionList")
		setShowPoppers({ ...initialPoppersState, users: true })
	}

	const changeQuery = (event) => {
		const query = event.target.value;
		const filterItems = usersData?.search_users_for_assigned_roles.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
		setSearchFilterData(filterItems)
	}

	const usersCheckboxToggle = (event, value) => {
		setUserCheckValues(value)
	}

	const userApplyButton = () => {
		console.log(userCheckValues, "user check values")
	}

	// State
	const stateClick = (event) => {
		showFilter(event, "filterSelectionList")
		setShowPoppers({ ...initialPoppersState, state: true })
	}

	const stateChecboxToggle = (event, value) => {
		setStateCheckBoxValues(value)
	}

	const stateApplyButton = () => {
		console.log(stateCheckBoxValues, "state apply button clicked")
	}

	//Date
	const [endDate, setEndDate] = useState(new Date())
	var ourDate = new Date();
	var pastDate = ourDate.getDate() - 7;
	ourDate.setDate(pastDate);
	const weekBeforeDate = ourDate;
	const [startDate, setStartDate] = useState(weekBeforeDate);
	const [dateError, setDateError] = useState("valid")

	const dateClick = (event) => {
		showFilter(event, "filterSelectionList")
		// setAnchorEl(null) 
		setShowPoppers({ ...initialPoppersState, date: true })
	}

	const dateChange = (startValue, endValue) => {
		if (startValue > new Date() || endValue > new Date()) {
			setDateError("invalid")
		} else {
			setDateError("valid")
		}
	}

	const clearDate = () => {
		setStartDate(weekBeforeDate)
		setEndDate(new Date())
		setDateError("valid")
	}

	const applyDate = () => {
		if (dateError === "valid") {
			console.log(startDate, endDate, "date applied")
		}
	}

	// tags
	const tagItemsClick = (event, index, tagName) => {
		showFilter(event, "tagsContainer")
		setSelectedTagIndex(index)
		setShowPoppers({ ...initialPoppersState, tags: true })
		setSelectedTagName(tagName)
	}
	const tagsCheckboxToggle = (event, value) => {
		setTagsCheckboxValues(value)
	}

	const tagsApplyButton = () => {
		console.log(tagsCheckboxValues, 'tags apply button')
	}
                                      
	return {
		pageLocation,                       
		usersData,  
		stateData,   
		ProjectsTagData,  
		studiesTagData,  
		projectDisplayType, 
		listOfProjects,  
		anchorEl,  
		setAnchorEl,  
		showContextMenu,  
		showPoppers,  
		searchFilterData,  
		userCheckValues,  
		setUserCheckValues,  
		stateCheckBoxValues,  
		setStateCheckBoxValues,  
		tagsCheckboxValues,  
		setTagsCheckboxValues,  
		selectedTagIndex,  
		applyFilterData, 
		// count, 
		onClickPlus,  
		onClickMinus,  
		onProjectDisplayTypeChange,  
		addButtonClick,  
		usersClick,  
		changeQuery, 
		usersCheckboxToggle,  
		userApplyButton,  
		stateClick,  
		stateChecboxToggle,  
		stateApplyButton,  
		dateClick,  
		startDate,  
		endDate, 
		dateError,  
		dateChange,  
		clearDate,  
		applyDate,  
		tagItemsClick,  
		tagsCheckboxToggle,  
		tagsApplyButton,
		setApplyFilterData  
	}
};


export default useTagFilter;