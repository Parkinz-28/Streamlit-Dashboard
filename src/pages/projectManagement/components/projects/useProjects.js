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
      const [getAllProjectsAppend, { dataAppend, loadingAppend, errorAppend }] = useLazyQuery(GET_ALL_PROJECTS);  
      
      const [hasMore, setHasMore] = useState(true);
      const increment = 4;
      const [count, setCount] = useState(4)

      useEffect(() => {
          getAllProjects({variables: {"objects": {
            "filter_status": null,
            "filter_fromdate": null,
            "filter_todate": null,
            "filter_tags":  null ,
            "filter_user_ids":  null
          },
          "filter_limit": increment,
          "filter_offset": null,
      }
      });
      }, []);

      const fetchMoreData = () => {
        setCount(count+increment)
        // data.search_projects.length <= count ? 
       getAllProjectsAppend({variables: {"objects": {
          "filter_status": null,
          "filter_fromdate": null,
          "filter_todate": null,
          "filter_tags":  null ,
          "filter_user_ids":  null
        },
        "filter_limit": increment,
        "filter_offset": count,
      }
    })
  }
    //  : setHasMore(false)
    // }


    return { loading, error, data, fetchMoreData, hasMore, loadingAppend, errorAppend, dataAppend}
  };


  export default useProjects;