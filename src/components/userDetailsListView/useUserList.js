import { useState } from "react";
import { useLazyQuery, useQuery } from "@apollo/client";
import { useEffect } from "react";
import { GET_PROJECT_MEMBER_ID } from "../../core/services/dataService/role/queries";
import { ROLE_ACCESS_STUDIES, BUTTON, CLICK_AWAY, SUCCESS } from "../../core/constants.js"
import { useTranslation } from "react-i18next";
import { getRolesByTitleCase } from "../../core/utilities/misc";

const useUserList = (props, tableData) => {
  const {selectedAccess, studyId, role, projectId, canRemoveUser} = props;
  const [getRoles, { refetch }] = useLazyQuery(GET_PROJECT_MEMBER_ID, { fetchPolicy: 'network-only' });
  const [data, setTableData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openRevoke, setShowRevokrMemberDialog] = useState(false);
  const [rowValue, setRowData] = useState([]);
  const [refreshData, setRefreshData] = useState(false);
  const [columns, setColData] = useState(tableData);
  const [openSnack, setOpenSnack] = useState(false);
  const [variant, setVariant] = useState('default');
  const [snackMessage, setSnackMessage] = useState('');
  const { t } = useTranslation();
  /**
   * Get all list of user from database depends on object value
   */
  useEffect(() => {
    getUserList();
  }, [selectedAccess, studyId, role, projectId, canRemoveUser]);

  useEffect(() => {
    setColData(tableData)
  }, [canRemoveUser]);
  
  useEffect(() => {
    if (props.refreshState || refreshData) {
      props.afterRefreshState(false);
      setRefreshData(false);
      refetch();
      getUserList();
    }
  }, [data, props.refreshState, refreshData]);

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
            userID: i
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

  const hideNewMemberDialog = () => {
		setShowRevokrMemberDialog(false);
	}

  const handleListRefresh = (status, message) => {
    if (message === SUCCESS) {
      setRefreshData(status);
      setSnackMessage(`${rowValue.name} ${t("HasBeenRemovedFrom")} ${(getRolesByTitleCase(rowValue.role))}`);
      setOpenSnack(true);
      setVariant(SUCCESS)
    }
    setRefreshData(status);
  }

  const setCurrentRow = (cellData) => {
    setRowData(cellData.row.original.userID);
     setShowRevokrMemberDialog(true);
    }

    const handleSnackClose = (event, reason) => {
      if (reason === CLICK_AWAY) return;
      setOpenSnack(false);
  };

  return { data, isLoading, columns, setCurrentRow, openRevoke, hideNewMemberDialog, rowValue, handleListRefresh, openSnack, variant, snackMessage, handleSnackClose };
};

export default useUserList;
