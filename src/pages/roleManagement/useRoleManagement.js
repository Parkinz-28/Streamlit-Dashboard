import React, { useState, useEffect } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_ALL_STUDY_ROLE, GET_ROLES } from "../../core/services/dataService/role/queries";
import { ROLE_ACCESS_APPLICATION, ROLE_ACCESS_STUDIES, ROLE_ACCESS_STUDY } from "./../../core/constants";
import { useSelector } from 'react-redux';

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

	const roles = useSelector((appSlice) => appSlice.appPrivileges);

	useEffect(() => {
		handleRole(ROLE_ACCESS_APPLICATION);
		handleStudy(ROLE_ACCESS_STUDIES);
		if (roles?.application.length > 0) {
			console.log("rolemanagement", roles);
		}
	}, [roles]);

	/**
	 * Click event get the list of role from selected study or application 
	 */
	const handleRole = (study) => {
		const roleList = getRoleList({ variables: { roleType: study && study.name ? ROLE_ACCESS_STUDY + "%" : study + "%" } });
		roleList.then(data => {
			if (data.data.role.length > 0) {
				setRolesData(data.data.role)
				setRoleContent(data.data.role[0]);
				setSelectedStudy(study);
			} else {
				setRolesData([]);
				setRoleContent({});
			}
		})  	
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

	const onSearch = (e, value) => {
		setOnSearch(value);
	}

	const hideNewMemberDialog = () => {
		setShowNewMemberDialog(false);
	}

	const updateExitingList = (status) => {
		setRefreshData(status);
		setShowNewMemberDialog(false);
	}

	const handleRefreshState = (status) => {
		setRefreshData(status);
	}
	
	return {selectedStudy, studiesData, selectedAccess, showStudies, roleContent, rolesData, showNewMemberDialog, search, refreshData, setShowStudies, setRoleContent, setSelectedAccess, handleRole, handleStudy, onSearch, showNewMember, hideNewMemberDialog, updateExitingList, handleRefreshState }
};

export default useRoleManagement;