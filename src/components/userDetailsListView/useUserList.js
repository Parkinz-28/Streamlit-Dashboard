import { useState } from "react";
import { useLazyQuery } from "@apollo/client";
import { useEffect } from "react";
import { GET_PROJECT_MEMBER_ID } from "../../core/services/dataService/role/queries";
import { ROLE_ACCESS_STUDIES } from "../../core/constants.js"

const useUserList = (props,tableData) => {
  const [ getRoles ] = useLazyQuery(GET_PROJECT_MEMBER_ID);
  const [data, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [columns] = useState(tableData);
  /**
   * Get all list of user from database depends on object value
   */
  useEffect(() => {
    const getRolesData = getRoles({variables: {
        objects: {
            role_type: props?.selectedAccess === ROLE_ACCESS_STUDIES ? "study" : props?.selectedAccess,
            project_ids: props.projectId ? "{"+props.projectId+"}" : null,
            study_ids: props.studyId ? "{"+props.studyId+"}" : null,
            roles: "{"+props.role+"}"
        }
      },
    });
    getRolesData.then((res) => {
      if (res && res.data && res.data.search_users_for_assigned_roles) {
        let dta = res.data.search_users_for_assigned_roles;
        if (dta && dta.length > 0) {
          setIsLoading(false)
          const data =  dta.map((i, index) => ({
              id: index,
              name: i.given_name + " " + i.family_name,
              email: i.email_id,
              status: i
          }))
          setTableData(data);
        } 
        else {
          setIsLoading(false)
          setTableData([]);
        }
      }
    } ).catch(error =>{
      setIsLoading(false)
      setTableData([]);
  });
}, [props.selectedAccess, props.studyId, props.role, props.projectId]);

  return { data, isLoading,columns };
};

export default useUserList;
