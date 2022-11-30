import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STATE } from "../../core/services/dataService/tags/queries";
import { GET_TAG_LIST } from '../../core/services/dataService/tags/queries';
import { GET_STUDIES_TAG_LIST } from "../../core/services/dataService/tags/queries";
import {GET_ALL_USERS} from "../../core/services/dataService/tags/queries";
import { FILTER_SELECTION_LIST, TAGS_CONTAINER, PROJECT } from "../../core/constants";

const useTagFilter = () => {
	const { loading: usersLoading, error: usersError, data: usersData } = useQuery(GET_ALL_USERS, {
		variables:
		{
			objects :
			{
				role_type : PROJECT
			}
		}
	})
	const { loading: loadingState, error: errorState, data: stateData } = useQuery(GET_ALL_STATE);
	const { loading: projectsTagLoading, error: projectsTagError, data: projectsTagData } = useQuery(GET_TAG_LIST)
	const { loading: studiesTagLoading, error: studiesTagError, data: studiesTagData } = useQuery(GET_STUDIES_TAG_LIST,
		{
			variables:
			{
				object :
				{
					study_group_id : 109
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
	const [getSearchValues, setGetSearchValues] = useState(usersData?.search_users_for_assigned_roles)

	/*
	*	addButtonClick function for showing context Menu Items
	*/
	const addButtonClick = () => {
		setShowContextMenu(!showContextMenu);
		setAnchorEl(null)
	}

	/*
	*	for showing Poppers
	*/
	const showFilter = (event, id) => {
		const ancho = document.getElementById(id);
		setAnchorEl(ancho)
	}

	/*
	*	showing users Popper
	*/
	const usersClick = (event) => {
		showFilter(event, FILTER_SELECTION_LIST)
		setShowPoppers({ ...initialPoppersState, users: true })
	}
	/*
	*	users search query
	*/
	const changeQuery = (event) => {
		const query = event.target.value;
		if (!query) {
			setSearchFilterData(usersData?.search_users_for_assigned_roles)
		} else {
			const filterItems = usersData?.search_users_for_assigned_roles.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
			setSearchFilterData(filterItems)
		}
	}

	/*
	*	showing state Popper
	*/
	const stateClick = (event) => {
		showFilter(event, FILTER_SELECTION_LIST)
		setShowPoppers({ ...initialPoppersState, state: true })
	}

	/*
	*	showing date Popper
	*/
	const dateClick = (event) => {
		showFilter(event, FILTER_SELECTION_LIST)
		setShowPoppers({ ...initialPoppersState, date: true })
	}

	/*
	*	showing tags Poppers
	*/
	const tagItemsClick = (event, index, tagName) => {
		showFilter(event, TAGS_CONTAINER)
		setSelectedTagIndex(index)
		setShowPoppers({ ...initialPoppersState, tags: true })
	}

	return {
		usersData,
		stateData,
		projectsTagData,
		studiesTagData,
		anchorEl,
		setAnchorEl,
		showContextMenu,
		setShowContextMenu,
		showPoppers,
		searchFilterData,
		selectedTagIndex,
		addButtonClick,
		usersClick,
		changeQuery,
		stateClick,
		dateClick,
		tagItemsClick,
		getSearchValues,
		setGetSearchValues
	}
};


export default useTagFilter;