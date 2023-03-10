import { useState, useEffect } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_ALL_STUDY_ROLE, GET_ROLES } from "../../core/services/dataService/role/queries";
import { useSelector } from 'react-redux';
import { ROLE_ACCESS_APPLICATION, ROLE_ACCESS_STUDIES, ROLE_ACCESS_STUDY, SUCCESS, ERROR } from "./../../core/constants";
import { useTranslation } from "react-i18next";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useRoleManagement = () => {

	/**
	 * Get all study data from database
	 */
	const [getStudyRoleList] = useLazyQuery(GET_ALL_STUDY_ROLE);
	const [getRoleList] = useLazyQuery(GET_ROLES);

    const [selectedAccess, setSelectedAccess] = useState("Application");
    const [selectedStudy, setSelectedStudy] = useState();
	const [rolesData, setRolesData] = useState([]);
	const [roleContent, setRoleContent] = useState("default");
    const [studiesData, setStudiesData] = useState([]);
	const [showStudies, setShowStudies] = useState(false);
	const [showNewMemberDialog, setShowNewMemberDialog] = useState(false);
	const [search, setOnSearch] = useState("");
	const [refreshData, setRefreshData] = useState(false);
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState("default");
	const [snackMessage, setSnackMessage] = useState("");
	const [applicationRoles, setApplicationRoles] = useState("");
	const [studiesRoles, setStudiesRoles] = useState([]);
	const [studiesPrivileges, setStudiesPrivileges] = useState("");
	const [isSearched, setIsSearched] = useState(false);
	
	const { t } = useTranslation();

	const roles = useSelector((appSlice) => appSlice.appPrivileges);
	useEffect(() => {
		handleRole(ROLE_ACCESS_APPLICATION);
		handleStudy(ROLE_ACCESS_STUDIES);
		if (roles?.application.length > 0) {
			setApplicationRoles(roles?.application[0]);
		}
		if (roles?.studies.length > 0) {
			setStudiesRoles(roles?.studies);
		}
	}, [roles]);

	/**
	 * Click event get the list of role from selected study or application 
	 */
	const handleRole = (study) => {
		const roleList = getRoleList({ variables: { roleType: study && study.name ? ROLE_ACCESS_STUDY + "%" : study + "%" } });
		roleList.then(data => {
			if (data?.data?.role?.length > 0) {
				setRolesData(data.data.role)
				setRoleContent(data.data.role[0]);
				setSelectedStudy(study);
				getSelectStudyPrivileges(study === ROLE_ACCESS_APPLICATION? "" : study);
			} else {
				setRolesData([]);
				setRoleContent({});
			}
		})  	
	}

	const getSelectStudyPrivileges = (studyData) => {
		setStudiesPrivileges("");
		const studyPrivileges = studiesRoles?.filter(v => v.scope_id == studyData?.study_id);
		setStudiesPrivileges(studyPrivileges[0]);
	}

	/**
	 * Click event get the list of studyies from study
	 */
	const handleStudy = (study) => {
		const studyList = getStudyRoleList({ variables: { roleType: study + "%" } });
		studyList.then(data => {
			setStudiesData(data?.data?.study);
		});
	};
	
	/**
	 * Click event to show the new member dialog
	 */
	const showNewMember = () => {
		setShowNewMemberDialog(true);
	}

	/**
	 *  Function to set the search input value
	 * @param {*} e 
	 * @param {*} value 
	 */
	const onSearch = (e, value) => {
		setOnSearch(value);
		setIsSearched(!isSearched);
	}

	const onSearchChange = (e, value)=>{
		if(value.trim().length === 0){
		setOnSearch(value);
		setIsSearched(!isSearched);
		}
	}

	/**
	 * Function to hide or display add new member dialog
	 */
	const hideNewMemberDialog = () => {
		setShowNewMemberDialog(false);
	}

	/**
	 * Function to display the updated user list after adding from new member and toast notification
	 * @param {*} status 
	 */
	const updateExitingList = (status, message) => {
		if (message === SUCCESS) {	
			setRefreshData(status);	
			setShowNewMemberDialog(false);	
            setVariant(SUCCESS);
            setSnackMessage(t("AddUserSuccess"));
            setOpenSnack(true);
		} else {
			setVariant(ERROR);
			setSnackMessage(t("AddUserFailed"));
            setOpenSnack(true);
		}
	}

	/**
	 * Function to handle the refresh state between user list and add new member dialog
	 * @param {*} status 
	 */
	const handleRefreshState = (status) => {
		setRefreshData(status);
	}	

	/**
	 * Function to handle the close snack bar
	 */
    const handleSnackClose = () => {
        setOpenSnack(false);
    }  
	
	return {selectedStudy, studiesData, selectedAccess, showStudies, roleContent, rolesData, showNewMemberDialog, search, refreshData, openSnack, variant, snackMessage, applicationRoles, setShowStudies, setRoleContent, setSelectedAccess, handleRole, handleStudy, onSearch, showNewMember, hideNewMemberDialog, updateExitingList, handleRefreshState, handleSnackClose, studiesRoles, studiesPrivileges,isSearched, onSearchChange }
};

export default useRoleManagement;