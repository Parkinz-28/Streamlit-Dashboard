import { useState } from "react";
import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect } from "react";
import { GET_PROJECT_MEMBER_ID } from "../../core/services/dataService/role/queries";
import { ROLE_ACCESS_STUDIES, BUTTON } from "../../core/constants.js"

const useUserList = (props, tableData) => {
  const [getRoles, { refetch }] = useLazyQuery(GET_PROJECT_MEMBER_ID, { fetchPolicy: 'network-only' });
  const [data, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [columns] = useState(props.canRemoveUser ? tableData : tableData.filter(element => {
    return element.Header !== BUTTON;
  }));
  /**
   * Get all list of user from database depends on object value
   */
  useEffect(() => {
    getUserList();
  }, [props.selectedAccess, props.studyId, props.role, props.projectId]);

  useEffect(() => {
    if (props.refreshState) {
      props.afterRefreshState(false);
      refetch();
      getUserList();
    }
  }, [data, props.refreshState]);

  const getUserList = () => {
    const getRolesData = getRoles({
      variables: {
        objects: {
          role_type: props?.selectedAccess === ROLE_ACCESS_STUDIES ? "study" : props?.selectedAccess,
          project_ids: props.projectId ? "{" + props.projectId + "}" : null,
          study_ids: props.studyId ? "{" + props.studyId + "}" : null,
          roles: "{" + props.role + "}"
        }
      },
    });

    getRolesData.then((res) => {
      if (res && res.data && res.data.search_users_for_assigned_roles) {
        let dta = res.data.search_users_for_assigned_roles;
        if (dta && dta.length > 0) {
          setIsLoading(false);
          const list = dta.map((i, index) => ({
            id: index,
            name: i.given_name + " " + i.family_name,
            email: i.email_id,
            status: i
          }));
          setTableData(list);
        }
        else {
          setIsLoading(false)
          setTableData([]);
        }
      }
    }).catch((error) => {
      setIsLoading(false);
      setTableData([]);
    });
  };

  return { data, isLoading, columns };
};

export default useUserList;
