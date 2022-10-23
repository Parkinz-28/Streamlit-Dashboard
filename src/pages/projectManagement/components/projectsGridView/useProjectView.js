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
    // const roleList = getRoleList({ variables: { roleType: data.label + "%" } });
    // const projList = getAllProjects({variables: {"objects": {
    //       "filter_status": null,
    //       "filter_fromdate": null,
    //       "filter_todate": null,
    //       "filter_tags":  null ,
    //       "filter_user_ids":  null
    //     },
    //     "filter_limit": 10,
    //     "filter_offset": 0
    // }
    // });
    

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

    // console.log(projList);

    // projList.then(data => {

    //     console.log(data.data)

    // })
    

    const unPinnningProject = () =>{
        alert("This will unpin the project")
    }

    const pinningProject = () => {
        alert("This will pin the project")
    }

    const goToExpertGroup = () => {
        alert("This will take you to Expert Group Workspace")
    }

    const goToTender = () => {
        alert("This will take you to Tender Workspace")
    }

    const goToExecution = () => {
        alert("This will take you to Execution Workspace")
    }

	return { loading, error, data, unPinnningProject, pinningProject, goToExpertGroup, goToTender, goToExecution }
};


export default useProjectView;