import { useQuery } from "@apollo/client";
import { useState } from "react";
import { PROJECT_MANAGER, PROJECT, SUCCESS, ERROR } from "../../../../../core/constants";
import { GET_ALL_PROJECTS } from "../../../../../core/services/dataService/projects/queries";
import { useTranslation } from "react-i18next";

const useProjectMembers = (props) => {

    const [roleSelected, setRoleSelected] = useState(PROJECT_MANAGER)
    const selectedAccess = PROJECT;
    const [searched, setSearched] = useState('')
	const [ search, setOnSearch ] = useState("");
  const [showNewMemberDialog, setShowNewMemberDailog] = useState(false);
	const [refreshData, setRefreshData] = useState(false);
  const [variant, setVariant] = useState('default');
	const [snackMessage, setSnackMessage] = useState("");
  const [openSnack, setOpenSnack] = useState(false);
  const [isSearched, setIsSearched] = useState(false)

	const { t } = useTranslation();

    const {
        data: allProjectsData,
      } = useQuery(GET_ALL_PROJECTS, {
        variables: {
          objects: {
            filter_status: null,
            filter_fromdate: null,
            filter_todate: null,
            filter_tags: null,
            filter_user_ids: null,
          },
          filter_limit: null,
          filter_offset: 0,
        },
      });

    const handleCancelDialog = () => {
        props.closeMemberDialog(false)
    }

    const onSearch = (e, value) => {
		setOnSearch(value);
    setIsSearched(!isSearched)
	}

  const onSearchChange = (e, value)=>{
		if(value.trim().length === 0){
		setOnSearch(value);
		setIsSearched(!isSearched);
		}
	}

  const showNewMember = () => {
    setShowNewMemberDailog(true);
  }
  const closeNewMemberDialog = () => {
		setShowNewMemberDailog(false);
	}

  /**
	 * Function to display the updated user list after adding from new member and toast notification
	 * @param {*} status 
	 */
	const updateExitingList = (status, message) => {
		if (message === SUCCESS) {	
			setRefreshData(status);	
			setShowNewMemberDailog(false);	
      setVariant(SUCCESS);
      setSnackMessage(t("AddUserSuccess"));
      setOpenSnack(true);
		} else {
			setVariant(ERROR);
			setSnackMessage(t("AddUserFailed"));
      setOpenSnack(true);
		}
	}

  /**
	 * Function to handle the close snack bar
	 */
   const handleSnackClose = () => {
    setOpenSnack(false);
  }
  
  /**
	 * Function to handle the refresh state between user list and add new member dialog
	 * @param {*} status 
	 */
	const handleRefreshState = (status) => {
		setRefreshData(status);
	}

    return {
      handleCancelDialog,
      searched,
      setSearched,
      roleSelected,
      setRoleSelected,
      selectedAccess,
      allProjectsData,
      onSearch,
      search,
      showNewMember,
      showNewMemberDialog,
      closeNewMemberDialog,
      updateExitingList,
      refreshData,
      variant,
      snackMessage,
      openSnack,
      handleSnackClose,
      handleRefreshState,
      isSearched,
      onSearchChange
    };
}

export default useProjectMembers;
