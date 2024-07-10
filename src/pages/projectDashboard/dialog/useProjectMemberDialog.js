import { useEffect, useState, useRef } from "react";
import { useMsal } from "@azure/msal-react";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { GET_PROJECT_MEMBER_LIST } from "@core/services/dataService/projects/queries";
import { ADD_PROJECT_MEMBER_ROLE } from "@core/services/dataService/projects/mutations";
import { getAllProjectRoles } from "@core/services/executionService/projectRolesRequest";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { getToken } from "@core/services/authService/authService";
import { useTranslation } from "react-i18next";
import { INVALID, VALID } from "@core/constants";

const useProjectMemberDialog = (props) => {
  const [getProjectMembers] = useLazyQuery(GET_PROJECT_MEMBER_LIST, { fetchPolicy: 'no-cache' });
  const [searchAllMember, setSearchAllMember] = useState("");
  const [filteredResult, setFilteredResult] = useState();
  const [searchMemberList, setSearchMemberList] = useState();
  const [openAddMember, setOpenAddMember] = useState(false)
  const [searchList, setSearchList] = useState(false)
  const [expanded, setExpanded] = useState(false);
  const [selectedMember, setSelectedMember] = useState(false);
  const [showExpressionExpanded, setShowExpressionExpanded] = useState(false);
  const [selectedRoleValue, setSelectedRoleValue] = useState("");
  const [roleDescValue, setRoleDescValue] = useState("")
  const [newMemberAdded, setNewMemberAdded] = useState("")
  const [isDirty, setIsDirty] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [filteredMemberList, setFilteredMemberList] = useState();
  const [searchProjectMember ,setSearchProjectMember] = useState("");
  const [filteredMemberUserRole, setFilteredMemberUserRole] = useState();
  const [searchFlag, setSearchFlag] =  useState();
  const { instance } = useMsal();
  const inputRef = useRef(null);
  const { t } = useTranslation();
  const [addProjectMember] = useMutation(ADD_PROJECT_MEMBER_ROLE)

  let schemaDetails = {
    stageListValues: yup
      .string()
      .required(t('select')),
    stageNote: yup.string().max(1000, t('NoteTextMaxLength'))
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

  const listMembers = {
    p_project: 6149,
    members: [{
      "user_id": "f34d3ebd-4849-4e58-8dcb-19824252a40d",
      "role_desc": "Owner",
      "project_role": "Owner"
    },
    {
      "user_id": "2e9a8505-e5c7-4047-9f18-337ae700d39b",
      "role_desc": "Editor",
      "project_role": "Editor"
    },
    {
      "user_id": "d2d2436d-61d3-40c4-9a9b-e98b51001417",
      "role_desc": "Owner desc111",
      "project_role": "Viewer"
    }]
  }

  console.log(listMembers,"listMembers")
  const onSubmit = () => {
    addProjectMember({
      variables: listMembers
    }).then(res => {
    })
      .catch(error => {
      });
  }

  const parseStatus = (name) => {
    return errors?.[name] ? INVALID : VALID;
  };

  const parseStatusMessage = (name) => {
    // Return the error message if it exists, or an empty string if there is no error.
    return errors?.[name]?.message || '';
  };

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

  const handleAutoSuggestion = (val) => {
    if (val === "") return null;
    let displayMemberName = [];
    filteredResult?.map((user) => {
      displayMemberName.push(user.displayName)
    })
    return displayMemberName;
  }

  const getExpressionSuggestions = (val, key) => {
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
  }

  const handleSelectedSearchValue = (val) => {
   const filteredMemberRole = props?.memberRolDetails?.find(role  => role?.user_id === val?.user_id)
   setSearchFlag(true)
   setFilteredMemberUserRole(filteredMemberRole)
  }

  const closeProjectMemberDialog = () => {
    props?.closeMemberDialog();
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
      const labelAddResultsRoles = res?.data?.app_user?.map((user) => (
        {
        ...user,
        label: user?.given_name + " " + user?.family_name
       }
    ))
    const filteredMemberRoleList = res?.data?.app_user?.map((user) => ( 
      props?.memberRolDetails?.find(role  => role?.user_id === user?.created_by)
    ))
    let suggestionListArray = [];
   filteredMemberRoleList?.map((user) => {
      if(user !== undefined){
      const memberList = {
        ...user,
        label: user?.app_user?.given_name + " " + user?.app_user?.family_name
       }
       suggestionListArray.push(memberList)
      }
     })
     setFilteredMemberList(suggestionListArray)
    }).catch((err) => {

    });
  }

  const onAddMemberClick = () => {
    setOpenAddMember(true)
  }

  const handleResultClick = (user) => {
    setSearchAllMember(user.displayName)
    addProjectMember(user)
  }

  const handleSelectedDropdownValue = (value) => {
    setIsDirty(true);
    setSelectedRoleValue(value)
  }

  const handleEnteredRoleDescValue = (value) => {
    setIsDirty(true);
    setRoleDescValue(value)
  }

  return {
    openAddMember,
    closeProjectMemberDialog,
    searchProjectMembers,
    onAddMemberClick,
    searchAllMember,
    filteredResult,
    searchValueChange,
    handleAutoSuggestion,
    searchList,
    inputRef,
    Response,
    getExpressionSuggestions,
    showExpressionExpanded,
    handleResultClick,
    handleSelectedValue,
    setExpanded,
    expanded,
    selectedMember,
    handleSubmit,
    onSubmit,
    control,
    setValue,
    parseStatus,
    parseStatusMessage,
    handleSelectedDropdownValue,
    handleEnteredRoleDescValue,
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
    handleSearchAutoSuggestion
    // addProjectMemberRole
  };
}

export default useProjectMemberDialog;