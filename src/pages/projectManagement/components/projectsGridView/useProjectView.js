import { GET_ALL_PROJECTS } from '../../../../core/services/dataService/projects/queries';
import { useLazyQuery } from "@apollo/client";
import { useEffect } from 'react';

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectView = () => {

	/**
	 * Get all study data from database
	 */
    const [getAllProjects, { data, loading, error }] = useLazyQuery(GET_ALL_PROJECTS);    

    useEffect(() => {
        getAllProjects({variables: {"objects": {
          "filter_status": null,
          "filter_fromdate": null,
          "filter_todate": null,
          "filter_tags":  null ,
          "filter_user_ids":  null
        },
        "filter_limit": 10,
        "filter_offset": 0
    }
    });
    }, []);    

    const unPinnningProject = (data) =>{
        alert(`This will unpin the ${data.project_name} project`)
    }

    const pinningProject = (data) => {
        alert(`This will pin the ${data.project_name} project`)
    }

    const goToExpertGroup = (data) => {
        alert(`This will take you to Expert Group of ${data.project_name}`)
    }

    const goToTender = (data) => {
        alert(`This will take you to Tender Workspace of ${data.project_name}`)
    }

    const goToExecution = (data) => {
        alert(`This will take you to Execution Workspace of ${data.project_name}`)
    }

	return { loading, error, data, unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution }
};


export default useProjectView;