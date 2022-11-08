import React, { useState, useEffect } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_ALL_STUDY, GET_ROLES } from "../../core/services/dataService/role/queries";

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
	const [getStudyList] = useLazyQuery(GET_ALL_STUDY);
	const [getRoleList] = useLazyQuery(GET_ROLES);

    const [selectedAccess, setSelectedAccess] = useState("Application");
    const [selectedStudy, setSelectedStudy] = useState();
	const [rolesData, setRolesData] = useState([]);
	const [roleContent, setRoleContent] = useState("default");
    const [studiesData, setStudiesData] = useState([]);
	const [showStudies, setShowStudies] = useState(false);

	useEffect(() => {
		const roleList = getRoleList({ variables: { roleType: "Application" + "%" } });
		roleList.then(data => {
			setRoleContent(data.data.role[0]);
			setRolesData(data.data.role);
		})
	}, []);

	/**
	 * Click event get the list of role from selected study or application 
	 */
	const handleRole = (study) => {
		const roleList = getRoleList({ variables: { roleType: study && study.name ? "Study%" : study + "%" } });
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
		const studyList = getStudyList({ variables: { roleType: study + "%" } });
		studyList.then(data => {
			setShowStudies(!showStudies)
			setStudiesData(data?.data?.study);
		})
    };

	return {selectedStudy, studiesData, selectedAccess, showStudies, roleContent, rolesData, setShowStudies, setRoleContent, setSelectedAccess, handleRole, handleStudy }
};

export default useRoleManagement;