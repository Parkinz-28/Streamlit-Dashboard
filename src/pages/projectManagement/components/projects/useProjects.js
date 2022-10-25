import { useState } from 'react';
import { GET_ALL_PROJECTS } from '../../../../core/services/dataService/projects/queries'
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

const useProjects = () => {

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

    const fetchMoreData = () => {
      data.search_projects.length <= 10 ?
      setHasMore(true)
          : 
      setHasMore(false)
  }

  const [hasMore, setHasMore] = useState(true);

	return { loading, error, data, fetchMoreData, hasMore}
};


export default useProjects;