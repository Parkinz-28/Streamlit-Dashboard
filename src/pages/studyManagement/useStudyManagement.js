import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";
import { useTranslation } from 'react-i18next';
import { SUCCESS, CLICK_AWAY } from "../../core/constants";


const useStudyManagement = () => {
	const [openDialog, setOpenDialog] = useState(false);
	const [openSnack, setOpenSnack] = useState(false);
	const [variant, setVariant] = useState('default');
	const [snackMessage, setSnackMessage] = useState('');
	const { t } = useTranslation();

	/**
	 * Get all study data from database
	 */
	const { data, loading, error } = useQuery(GET_ALL_STUDY);

	/**
	 * show study dialog and set snackbar
	 */
	const handleCreateStudyDialog = (isOpen, successEditStudy = false) => {
		setOpenDialog(isOpen);
		if (successEditStudy) {
			setVariant(SUCCESS);
			setSnackMessage(t("CreateStudySuccesMessage"));
			setOpenSnack(true);
		}
	}

	/**
	 * Close the snackbar and study dialog
	 * @param {object} event-  handle snackbar event, its is mandatory param. 
	 * @param {string} reason- if reason is clickaway then dont close the snackbar immediately.
	 */
	const handleSnackClose = (event, reason) => {
		if (reason === CLICK_AWAY) return;
		setOpenSnack(false);
		handleCreateStudyDialog(false);
	};

	return {
		loading, error, data, handleCreateStudyDialog, openDialog, openSnack, setOpenSnack,
		variant, setVariant, snackMessage, setSnackMessage, handleSnackClose
	}
};

export default useStudyManagement;