import { useState } from "react";
import { useQuery } from "@apollo/client";
import { GET_ALL_STUDY } from "../../core/services/dataService/studyManagement/queries";
import apolloClient from "../../core/services/dataService/graphQLClient";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudyManagement = () => {
	const data = useQuery(GET_ALL_STUDY, {
		client: apolloClient,
		fetchPolicy: "no-cache",
	  });

	return {data}
};

export default useStudyManagement;