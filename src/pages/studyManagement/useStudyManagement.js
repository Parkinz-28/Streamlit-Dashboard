import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";
import { useTranslation } from 'react-i18next';
import { SUCCESS, CLICK_AWAY } from "../../core/constants";


const useStudyManagement = () => {
	const [openDialog, setOpenDialog] = useState(false);
	const [openSnack, setOpenSnack] = useState(false);
	const [variant, setVariant] = useState('default');
	const [snackMessage, setSnackMessage] = useState('');
	const [selectedStudyData, setSelectedStudyData] = useState({});
	const [editStudy, setEditStudy] = useState(false);
	const { t } = useTranslation();

	/**
	 * Get all study data from database
	 */
	const { data, loading, error } = useQuery(GET_ALL_STUDY);

	useEffect(() => {
		if (!loading && data?.study?.length > 0) {
			setSelectedStudyData(selectedStudyData.name ? selectedStudyData : data.study[0])
		}
	}, [data]);



	/**
	 * show study dialog and set snackbar
	 */
	const createStudyDialog = () => {
		setEditStudy(false);
		handleCreateStudyDialog(true);
	};
	const editStudyDialog = () => {
		setEditStudy(true);
		handleCreateStudyDialog(true);
	};
	const handleCreateStudyDialog = (isOpen, successEditStudy = false, selectedStudy = {}) => {
		setOpenDialog(isOpen);
		if (successEditStudy) {
			setSelectedStudyData(selectedStudy);
			setVariant(SUCCESS);
			setSnackMessage(t("CreateStudySuccesMessage"));
			setOpenSnack(true);
		}
	}

	const handleSnackClose = (event, reason) => {
		if (reason === CLICK_AWAY) return;
		setOpenSnack(false);
	};

	return {
		loading, error, data, handleCreateStudyDialog, openDialog, openSnack, setOpenSnack,
		variant, setVariant, snackMessage, setSnackMessage, handleSnackClose, selectedStudyData, setSelectedStudyData, editStudy, setEditStudy, createStudyDialog, editStudyDialog
	}
};

export default useStudyManagement;