import { GET_USER_ROLE_PRIVILEGES } from "../core/services/dataService/role/queries";
import { useQuery } from "@apollo/client";
import { useDispatch } from 'react-redux';
import { useEffect } from "react";
import { setPrivileges } from "./appSlice";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useApp = () => {
	const { data, loading, error } = useQuery(GET_USER_ROLE_PRIVILEGES);

	const dispatch = useDispatch();

	useEffect(() => {
		if (data) {
			dispatch(setPrivileges(data));			
		}
	})

	return { data, loading, error };
};

export default useApp;