import { useEffect, useState, useRef } from "react";
import { useMsal } from "@azure/msal-react";
import { useForm } from "react-hook-form";
import { useParams } from 'react-router-dom';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useLazyQuery } from "@apollo/client";
import { GET_PROJECT_MEMBER_LIST } from "@core/services/dataService/projects/queries";
import { ADD_PROJECT_MEMBER_ROLE } from "@core/services/dataService/projects/mutations";
import { getAllProjectRoles } from "@core/services/executionService/projectRolesRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useTranslation } from "react-i18next";
import { INVALID, VALID } from "@core/constants";

const useProjectMemberDialog = (props) => {
  const { urlProjectId } = useParams();
  const [getProjectMembers] = useLazyQuery(GET_PROJECT_MEMBER_LIST, { fetchPolicy: 'no-cache' });
  const [searchAllMember, setSearchAllMember] = useState("");
  const [filteredResult, setFilteredResult] = useState();
  const [searchMemberList, setSearchMemberList] = useState();
  const [openAddMember, setOpenAddMember] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selectedMember, setSelectedMember] = useState(false);
  const [showExpressionExpanded, setShowExpressionExpanded] = useState(false);
  const [selectedRoleValue, setSelectedRoleValue] = useState();
  const [roleDescValue, setRoleDescValue] = useState("")
  const [newMemberAdded, setNewMemberAdded] = useState("")
  const [isDirty, setIsDirty] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [filteredMemberList, setFilteredMemberList] = useState();
  const [searchProjectMember, setSearchProjectMember] = useState("");
  const [filteredMemberUserRole, setFilteredMemberUserRole] = useState();
  const [members, setMembers] = useState([]);
  const [openConfirmationwindow, setOpenConfirmationWindow] = useState();
  const [newRolDesc, setNewRolDesc] = useState([]);
  const [searchFlag, setSearchFlag] = useState();
  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const [addProjectMember] = useMutation(ADD_PROJECT_MEMBER_ROLE)
  const { instance } = useMsal();
  const inputRef = useRef(null);
  const { t } = useTranslation();

  let schemaDetails = {
    projectRole: yup.string().required(t("SelectProjectRole"))
  };

  const schema = yup.object().shape(schemaDetails);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    return errors?.[name]?.message || '';
  };

  const onSubmit = (e) => {
    console.log(errors, "errorsss")
    addNewMembers(members)
    props?.closeMemberDialog();
  }

  const updateProjectRole = (value, index) => {
    const updatedList = [...newMemberListArray];
    updatedList[index].project_role = value
    newMemberListArray = updatedList
  }

  const updateProjectRoleDes = (value, index) => {
    const updatedList = [...newMemberListArray];
    updatedList[index].role_desc = value
    setNewRolDesc(updatedList)
    newMemberListArray = updatedList
  }

  const handleSearch = (input) => {
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      getAllProjectRoles(token)
        .then((res) => {
          if (input === "") {
            setExpanded(false)
          } else {
            const labelAddResults = res?.data?.success?.map((user) => ({
              ...user,
              label: user?.displayName
            }))
            const newFilteredResults = labelAddResults?.filter(user =>
              user?.displayName?.toLowerCase().includes(input?.toLowerCase()))
            setFilteredResult(newFilteredResults)
            setExpanded(true)
          }
        })
    })
  }

  const addNewMembers = () => {
    addProjectMember({
      variables: {
        "p_project": {
          "project_id": urlProjectId,
          "members": newFilteredArray
        }
      }
    }).then(res => {
      displaySuccessSnackBar(t('ProjectRoleAdded'));
    })
      .catch(error => {
        displayErrorSnackBar(t('FailedToUpdateDetails'))
      });
  }

  const searchProjectMembers = (searchValue) => {
    getProjectMembers({
      variables: {
        searchVal: "%" + searchValue + "%"
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      setSearchMemberList(res?.data?.app_user)
      const filteredMemberRoleList = res?.data?.app_user?.map((user) => (
        props?.memberRolDetails?.find(role => role?.user_id === user?.created_by)
      ))
      let suggestionListArray = [];
      filteredMemberRoleList?.map((user) => {
        if (user !== undefined) {
          const memberList = {
            ...user,
            label: user?.app_user?.given_name + " " + user?.app_user?.family_name
          }
          suggestionListArray.push(memberList)
        }
      })
      setFilteredMemberList(suggestionListArray)
    }).catch((err) => {
      displayErrorSnackBar(t('FailedToSearchMember'))
    });
  }

  // useEffect(()=>{
  //   const mergedList = newMemberListArray.flatMap(group => group.users);
  //   console.log(mergedList,"mergedList")
  // })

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
    setMembers(prevValue => [...prevValue, newMember])
    setRoleDescValue("")
    setSelectedMember(false)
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
    setShowExpressionExpanded(true);
  }

  const searchValueChange = (event) => {
    const input = event.target.value
    if (input !== "") {
      setExpanded(true)
    }
    else {
      setExpanded(false)
    }
    setSearchAllMember(input)
    handleSearch(input)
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
    searchProjectMembers(input);
  }

  const handleSearchAutoSuggestion = (val) => {
    if (val === "") return null;
    let displayProjectMemberName = [];
    displayProjectMemberName.push(filteredMemberList?.label)
    return displayProjectMemberName;
  }

  const handleSelectedValue = (val) => {
    setNewMemberAdded(val)
    setSelectedMember(true)
    setExpanded(false)
    getNewAddedMemberList(val);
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
  }

  let newMemberListArray = [];
  if (props?.memberRolDetails !== undefined) {
    const newFilteredResult = [...members.reverse(), ...newRolDesc, ...props?.memberRolDetails]
    newMemberListArray = newFilteredResult.reduce((accumulator, current) => {
      if (!accumulator.find(item => item?.user_id === current?.user_id)) {
        accumulator.push(current);
      }
      return accumulator;
    }, [])
  }
  
  const newFilteredArray = newMemberListArray.map(item => ({
    user_id: item.user_id,
    role_desc: item.role_desc,
    project_role: item.project_role,
  }))

    const roleOrder = {
      "Owner": 1,
      "Editor": 2,
      "Viewer": 3
    };
    
    const sortedMemberDetails = newMemberListArray.sort((a, b) => {
    const roleComparison = roleOrder[a.project_role] - roleOrder[b.project_role]

    if(roleComparison !== 0){
      return roleComparison;
    }
    
    const nameA = a.app_user.given_name.toLowerCase();
    const nameB = b.app_user.given_name.toLowerCase();
    if(nameA < nameB) return -1 
    if(nameA > nameB) return 1
    return 0;
  })


  return {
    openAddMember,
    closeProjectMemberDialog,
    searchProjectMembers,
    onAddMemberClick,
    searchAllMember,
    filteredResult,
    searchValueChange,
    handleAutoSuggestion,
    inputRef,
    getMembersSuggestions,
    showExpressionExpanded,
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
    searchMemberList,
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
    newMemberListArray,
    openConfirmationwindow,
    setOpenConfirmationWindow,
    updateProjectRole,
    updateProjectRoleDes
  };
}

export default useProjectMemberDialog;