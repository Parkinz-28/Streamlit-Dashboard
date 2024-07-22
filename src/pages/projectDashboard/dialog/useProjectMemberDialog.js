import { useState, useRef, useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { useForm } from "react-hook-form";
import { useParams } from 'react-router-dom';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useLazyQuery } from "@apollo/client";
import { GET_PROJECT_MEMBER_ROLE } from "@core/services/dataService/projects/queries";
import { ADD_PROJECT_MEMBER_ROLE } from "@core/services/dataService/projects/mutations";
import { getAllProjectRoles } from "@core/services/executionService/projectRolesRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { INVALID, VALID } from "@core/constants";

const useProjectMemberDialog = (props) => {
  const { urlProjectId } = useParams();
  const [getProjectMemberRole] = useLazyQuery(GET_PROJECT_MEMBER_ROLE, { fetchPolicy: 'no-cache' });
  const [searchAllMember, setSearchAllMember] = useState("");
  const [filteredResult, setFilteredResult] = useState();
  const [memberRoleDetails, setMemberRoleDetails] = useState([]);
  const [openAddMember, setOpenAddMember] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selectedMember, setSelectedMember] = useState(false);
  const [showExpanded, setShowExpanded] = useState(false);
  const [selectedRoleValue, setSelectedRoleValue] = useState();
  const [roleDescValue, setRoleDescValue] = useState("")
  const [newMemberAdded, setNewMemberAdded] = useState("")
  const [isDirty, setIsDirty] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [filteredMemberList, setFilteredMemberList] = useState();
  const [searchProjectMember, setSearchProjectMember] = useState("");
  const [filteredMemberUserRole, setFilteredMemberUserRole] = useState();
  const [openConfirmationWindow, setOpenConfirmationWindow] = useState(false);
  const [searchFlag, setSearchFlag] = useState();
  const [addNewMemberList, setAddNewMemberList] =useState();
  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const [addProjectMember] = useMutation(ADD_PROJECT_MEMBER_ROLE)
  const { instance } = useMsal();
  const inputRef = useRef(null);
  const { t } = useTranslation();
  
  const accountId = instance?.getActiveAccount()?.localAccountId;
  const isAddToJoinButtonShow = memberRoleDetails.find(member => {return member.user_id === accountId}) === undefined;

  let schemaDetails = {};
  memberRoleDetails.forEach((element, index) => {
    schemaDetails["projectRole" + index] = yup
      .string()
      .required(t("SelectProjectRole"));
    schemaDetails["roleDescription" + index] = yup
      .string()
      .max(50, t("RoleDescriptionErrorMsg"));
  });

  const schema = yup.object().shape(schemaDetails);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue
  } = useForm({
    resolver: yupResolver(schema),
  });

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    if (errors?.[name]?.message) {
      return String(errors?.[name]?.message);
    } else {
      return "";
    }
  };

  const onSubmit = (e) => {
    addNewMembers()
  }

  const updateProjectRole = (value, index) => {
    const updatedList = memberRoleDetails;
    updatedList[index].project_role = value
    setMemberRoleDetails(updatedList);
  }

  const updateProjectRoleDes = (value, index) => {
    let updatedList = [...memberRoleDetails];
    updatedList[index].role_desc = value;
    setMemberRoleDetails(updatedList);
  }

  const getAddedLabelResult = (response) => {
    return response?.data?.success?.map((user) => ({
      ...user,
      label: user?.displayName
    }))
  }

  const getNewFilteredResult = (labelAddResults, input) => {
    return labelAddResults?.filter(user =>
      user?.displayName?.toLowerCase().includes(input?.toLowerCase()) || user?.mail?.toLowerCase().includes(input?.toLowerCase()))
  }

  const getSearchedUserResult = (newFilteredResults, existingUsersIds) => {
    return newFilteredResults.filter(user => !existingUsersIds.includes(user.id))
  }

  const handleSearch = () => {
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      getAllProjectRoles(token)
        .then((res) => {
          setAddNewMemberList(res)
        })
    })
  }

  const addNewMembers = () => {
    addProjectMember({
      variables: {
        "p_project": {
          "project_id": urlProjectId,
          "members": memberRoleDetails
        }
      }
    }).then(res => {
      displaySuccessSnackBar(t('ProjectRoleAdded'));
      props?.closeMemberDialog();
    })
      .catch(error => {
        displayErrorSnackBar(t('FailedToUpdateDetails'))
      });
  }

  const searchProjectRoleMembers = (searchValue) => {
    const memberLabel = memberRoleDetails?.map(member => ({
      ...member,
      label: `${member.app_user.given_name} ${member.app_user.family_name}`
    }))
    memberLabel?.filter(member => {
      const { given_name, family_name } = member.app_user;
      return (
        given_name.toLowerCase().includes(searchValue.toLowerCase()) ||
        family_name.toLowerCase().includes(searchValue.toLowerCase())
      );
    });
    setFilteredMemberList(memberLabel)
  }


  const memberProjectRole = () => {
    getProjectMemberRole({
      variables: {
        projectid: urlProjectId
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      const memberRoles = res?.data?.member_project_role;
      memberRoles.length && memberRoles.map((role, index) => {
        setValue(("projectRole" + index), role?.project_role, { shouldValidate: true })
      });
      const sortingResult = getOrderedList(memberRoles)
      setMemberRoleDetails(sortingResult);
      props?.setIsLoading(false)
    }).catch((err) => {
      displayErrorSnackBar(t('FailedToGetMemberDetails'))
    })
  }

  useEffect(() => {
    memberProjectRole();
  }, [])

  const getNewAddedMemberList = (memberDetails) => {
    const newMember = {
      user_id: memberDetails?.id,
      role_desc: roleDescValue,
      project_role: selectedRoleValue,
      app_user: {
        given_name: memberDetails?.givenName,
        family_name: memberDetails?.surname,
      }
    }
    return newMember;
  }

  const handleAutoSuggestion = (val) => {
    if (val === "") return null;
    let displayMemberName = [];
    filteredResult?.map((user) => {
      displayMemberName.push(user.displayName)
    })
    return displayMemberName;
  }

  const getMembersSuggestions = (val, key) => {
    setShowExpanded(true);
  }

  const searchValueChange = (event) => {
    const input = event.target.value
    if (input !== "") {
      setExpanded(true)
      const existingUsersIds = memberRoleDetails?.map(role => role.user_id)
      const labelAddResults = getAddedLabelResult(addNewMemberList)
      const newFilteredResults = getNewFilteredResult(labelAddResults, input)
      const seacrhedUserResult = getSearchedUserResult(newFilteredResults, existingUsersIds)
      setFilteredResult(seacrhedUserResult)
      setExpanded(true)
    }
    else {
      setExpanded(false)
    }
    setSearchAllMember(input)
    }

  const searchValueMemberChange = (event) => {
    const input = event.target.value
    if (input !== "") {
      setSearchExpanded(true)
    }
    else {
      setSearchExpanded(false)
    }
    setSearchProjectMember(input)
    searchProjectRoleMembers(input);
  }

  const handleSearchAutoSuggestion = (val) => {
    if (val === "") return null;
    let displayProjectMemberName = [];
    displayProjectMemberName.push(filteredMemberList?.label)
    return displayProjectMemberName;
  }

  const getOrderedList = (newFilteredResult) => {
    const roleOrder = {
      "Owner": 1,
      "Editor": 2,
      "Viewer": 3
    };

    return newFilteredResult.sort((a, b) => {
      const roleComparison = roleOrder[a.project_role] - roleOrder[b.project_role]

      if (roleComparison !== 0) {
        return roleComparison;
      }

      const nameA = a.app_user.given_name.toLowerCase();
      const nameB = b.app_user.given_name.toLowerCase();
      if (nameA < nameB) return -1
      if (nameA > nameB) return 1
      return 0;
    })
  }

  const handleSelectedValue = (val) => {
    const newValue = getNewAddedMemberList(val);
    const newFilteredResult = [...memberRoleDetails, newValue];
    const sortingResult = getOrderedList(newFilteredResult)
    setMemberRoleDetails(sortingResult);
    setNewMemberAdded(val)
    setSelectedMember(true)
    setExpanded(false)
    setIsDirty(true);
  }

  const handleSelectedSearchValue = (val) => {
    setSearchFlag(true)
    setFilteredMemberUserRole(val)
  }

  const closeProjectMemberDialog = () => {
    if (isDirty) {
      setOpenConfirmationWindow(true);
    } else {
      props?.closeMemberDialog();
    }
  }

  const onAddMemberClick = () => {
    setOpenAddMember(true)
    handleSearch();
  }

  const getAccess = () => {
    const url = import.meta.env.REACT_APP_NEW_USER_ACCESS;
    window.open(
      url,
      "_blank"
    )
  }

  return {
    isAddToJoinButtonShow,
    openAddMember,
    closeProjectMemberDialog,
    onAddMemberClick,
    searchAllMember,
    filteredResult,
    searchValueChange,
    handleAutoSuggestion,
    inputRef,
    getMembersSuggestions,
    showExpanded,
    handleSelectedValue,
    setExpanded,
    expanded,
    handleSubmit,
    onSubmit,
    control,
    setValue,
    parseStatus,
    parseStatusMessage,
    roleDescValue,
    selectedRoleValue,
    newMemberAdded,
    searchExpanded,
    searchProjectMember,
    searchValueMemberChange,
    filteredMemberList,
    handleSelectedSearchValue,
    setSearchExpanded,
    filteredMemberUserRole,
    searchFlag,
    handleSearchAutoSuggestion,
    setIsDirty,
    setRoleDescValue,
    setSelectedRoleValue,
    selectedMember,
    openConfirmationWindow,
    setOpenConfirmationWindow,
    updateProjectRole,
    updateProjectRoleDes,
    memberRoleDetails,
    searchProjectRoleMembers,
    getAccess,
    errors
  };
}

export default useProjectMemberDialog;