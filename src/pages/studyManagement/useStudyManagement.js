import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudyManagement = () => {
	const [showCreateEditStudy, setCreateEditStudy] = useState(false);
	const data = useQuery(GET_ALL_STUDY);

	return { data, showCreateEditStudy, setCreateEditStudy }
};

export default useStudyManagement;