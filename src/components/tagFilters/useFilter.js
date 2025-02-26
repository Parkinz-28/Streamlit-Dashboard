import { useState } from "react";
import { FILTER_SELECTION_LIST } from "@core/constants";
import { setVisibilityTempData } from "@pages/projectManagement/projectManagementSlice";
import { useDispatch} from "react-redux";

const useFilter = () => {
	const dispatch = useDispatch();
	const initialPoppersState = {
		date: false,
		visibility: false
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
    /*
	*	showing date Popper
	*/
	const visibilityFilterClick = (event) => {
		if (showPoppers.visibility) {
			showFilter(event, null)
			setShowPoppers({ ...initialPoppersState, visibility: false })
		} else {
			showFilter(event, FILTER_SELECTION_LIST)
			setShowPoppers({ ...initialPoppersState, visibility: true })
		}
	}

	const clearAllFilter = (clearData) => {
		clearData({
            visibility: [],
			date: {},
		})
		setShowContextMenu(false);
		dispatch(setVisibilityTempData([]));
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
		setSelectedFilter,
		visibilityFilterClick,
	}
};


export default useFilter;