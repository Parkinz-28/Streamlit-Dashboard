import { useState } from "react";
import { FILTER_SELECTION_LIST, TAGS_CONTAINER, PROJECT, USERS, STATE, DATE, DROPDOWN_MENU } from "../../core/constants";


const useFilter = () => {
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
	const [applyHandler, setApplyHandler] = useState(false);
	const [filterGroupOpen, setFilterGroupOpen] = useState(false);

	/*
	*	addButtonClick function for showing context Menu Items
	*/
	const openPopper = (event, item) => {
		if(item.id === USERS){
			if(showPoppers.users){
				showFilter(event, null);
				setShowPoppers({ ...initialPoppersState, users: false });
			} else {
				showFilter(event, `${DROPDOWN_MENU}-children-container`);
				setShowPoppers({ ...initialPoppersState, users: true })
			}
		} else if (item.id === STATE){
			if(showPoppers.state){
				showFilter(event, null)
				setShowPoppers({ ...initialPoppersState, state: false })
			} else {
				showFilter(event, `${DROPDOWN_MENU}-children-container`)
				setShowPoppers({ ...initialPoppersState, state: true })
			}
		} else if (item.id === DATE){
			if(showPoppers.date){
				showFilter(event, null)
				setShowPoppers({ ...initialPoppersState, date: false })
			} else {
				showFilter(event, `${DROPDOWN_MENU}-children-container`)
				setShowPoppers({ ...initialPoppersState, date: true })
			}	
		}
	};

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

	const toggleContextMenu = (evt, open) => {
		if(evt === null) return;
		setApplyHandler(true)
		setAnchorEl(null);
		setShowPoppers({...initialPoppersState});
		if(!open) setApplyHandler(false)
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
		clearAllFilter,
		openPopper,
		toggleContextMenu,
		applyHandler,
		setApplyHandler,
		filterGroupOpen,
		setFilterGroupOpen
	}
};


export default useFilter;