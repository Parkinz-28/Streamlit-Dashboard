import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";
import { useTranslation } from 'react-i18next';
import { SUCCESS } from "../../core/constants";
import { displaySnackBar } from "components/snackBar/store/snackBarSlice";
import { useDispatch } from "react-redux";

const useStudyManagement = () => {
	const [openDialog, setOpenDialog] = useState(false);
	const [selectedStudyData, setSelectedStudyData] = useState({});
	const [editStudy, setEditStudy] = useState(false);
	const { t } = useTranslation();
	const dispatch = useDispatch(); 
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
			dispatch(displaySnackBar({
				message: t("CreateStudySuccesMessage"),
				variant: SUCCESS
			  }));
		}
	}

	return {
		loading, error, data, handleCreateStudyDialog, openDialog, selectedStudyData, setSelectedStudyData, editStudy, setEditStudy, createStudyDialog, editStudyDialog
	}
};

export default useStudyManagement;