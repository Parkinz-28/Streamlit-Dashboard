import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";


const useStudyManagement = () => {
	const [openDialog, setOpenDialog] = useState(false);
	const { data, loading, error } = useQuery(GET_ALL_STUDY);
	/**
	 * show study dialog 
	 */
	const handleCreateStudyDialog = (isOpen) => {
		setOpenDialog(isOpen)
	}

	return { loading, error, data, handleCreateStudyDialog, openDialog }
};

export default useStudyManagement;