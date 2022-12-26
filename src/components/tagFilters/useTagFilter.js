import { useState } from "react";
import { FILTER_SELECTION_LIST, TAGS_CONTAINER, PROJECT } from "../../core/constants";


const useTagFilter = () => {
	const initialPoppersState = {
		users: false,
		state: false,
		date: false,
		tag: false
	}
	const [anchorEl, setAnchorEl] = useState(null);
	const [showContextMenu, setShowContextMenu] = useState(false)
	const [showPoppers, setShowPoppers] = useState(initialPoppersState);
	const [selectedTagIndex, setSelectedTagIndex] = useState();
	const [selectedTagName, setSelectedTagName] = useState();

	/*
	*	addButtonClick function for showing context Menu Items
	*/
	const addButtonClick = () => {
		setShowContextMenu(!showContextMenu);
		if(!showContextMenu){
			setShowPoppers({...initialPoppersState});
			setSelectedTagIndex();
			setSelectedTagName();
		}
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
		if(showPoppers.users){
			showFilter(event, null);
			setShowPoppers({ ...initialPoppersState, users: false });
		} else {
			showFilter(event, FILTER_SELECTION_LIST);
			setShowPoppers({ ...initialPoppersState, users: true })
		}
	}

	/*
	*	showing state Popper
	*/
	const stateClick = (event) => {
		if(showPoppers.state){
			showFilter(event, null)
			setShowPoppers({ ...initialPoppersState, state: false })
		} else {
			showFilter(event, FILTER_SELECTION_LIST)
			setShowPoppers({ ...initialPoppersState, state: true })
		}
	}

	/*
	*	showing date Popper
	*/
	const dateClick = (event) => {
		if(showPoppers.date){
			showFilter(event, null)
			setShowPoppers({ ...initialPoppersState, date: false })
		} else {
			showFilter(event, FILTER_SELECTION_LIST)
			setShowPoppers({ ...initialPoppersState, date: true })
		}
	}

	/*
	*	showing tags Poppers
	*/
	const tagItemsClick = (event, value, tagName) => {
		if(selectedTagIndex === value){
			showFilter(event, null)
			setShowPoppers({ ...initialPoppersState, tag: false })
			setSelectedTagIndex()
			setSelectedTagName("")
		}else {
			showFilter(event, TAGS_CONTAINER)
			setSelectedTagIndex(value)
			setSelectedTagName(tagName)
			setShowPoppers({ ...initialPoppersState, tag: true })
		}
	}

	const clearAllFilter = (clearData) => {
		clearData({
            users: [],
            states: [],
            date: {},
            ProjectTags: {},
            StudyTags: {}
        })
		setShowContextMenu(false);
	}

	return {
		anchorEl,
		setAnchorEl,
		showContextMenu,
		setShowContextMenu,
		showPoppers,
		selectedTagIndex,
		addButtonClick,
		usersClick,	
		stateClick,
		dateClick,
		tagItemsClick,
		selectedTagName,
		clearAllFilter
	}
};


export default useTagFilter;