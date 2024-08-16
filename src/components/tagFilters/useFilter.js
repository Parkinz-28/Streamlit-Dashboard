import { useState } from "react";
import { FILTER_SELECTION_LIST } from "@core/constants";

const useFilter = () => {
	const initialPoppersState = {
		date: false
	}
	const [anchorEl, setAnchorEl] = useState(null);
	const [showContextMenu, setShowContextMenu] = useState(false)
	const [showPoppers, setShowPoppers] = useState(initialPoppersState);
	const [applyHandler, setApplyHandler] = useState(false);
	const [filterGroupOpen, setFilterGroupOpen] = useState(false);
	const [selectedFilter, setSelectedFilter] = useState();

	/*
	*	addButtonClick function for showing context Menu Items
	*/
	const addButtonClick = () => {
		setShowContextMenu(!showContextMenu);
		if (!showContextMenu) {
			setShowPoppers({ ...initialPoppersState });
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
	*	showing date Popper
	*/
	const dateClick = (event) => {
		if (showPoppers.date) {
			showFilter(event, null)
			setShowPoppers({ ...initialPoppersState, date: false })
		} else {
			showFilter(event, FILTER_SELECTION_LIST)
			setShowPoppers({ ...initialPoppersState, date: true })
		}
	}

	const clearAllFilter = (clearData) => {
		clearData({

			date: {},
		})
		setShowContextMenu(false);
	}

	const toggleContextMenu = (evt, open) => {
		if (evt === null) return;
		setApplyHandler(true)
		setAnchorEl(null);
		setShowPoppers({ ...initialPoppersState });
		if (!open) setApplyHandler(false)
	}

	return {
		anchorEl,
		setAnchorEl,
		showContextMenu,
		setShowContextMenu,
		showPoppers,
		addButtonClick,
		dateClick,
		clearAllFilter,
		toggleContextMenu,
		applyHandler,
		setApplyHandler,
		filterGroupOpen,
		setFilterGroupOpen,
		selectedFilter,
		setSelectedFilter
	}
};


export default useFilter;