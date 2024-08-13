import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useMsal } from "@azure/msal-react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useLazyQuery } from "@apollo/client";
import useMediaQuery from '@material-ui/core/useMediaQuery';
import { projectStatus } from "@core/enums";
import { INVALID, VALID, OWNER, EDITOR, VIEWER, PROJECTROLEDROPDOWN, ROLEDESCRIPTIONVALUE } from "@core/constants";
import { getToken } from "@core/services/authService/authService";
import { utilityServiceApiRequest } from "@core/services/authService/authConfig";
import { GET_PROJECT_MEMBER_ROLE } from "@core/services/dataService/projects/queries";
import { ADD_PROJECT_MEMBER_ROLE } from "@core/services/dataService/projects/mutations";
import { getAllProjectRoles } from "@core/services/executionService/projectRolesRequest";
import useSnackBarService from "@core/utilities/useSnackBarService";
import useConfirmationService from "@core/utilities/useConfirmationService";
import { setIsMemberDialogDirty } from "@pages/projectManagement/projectManagementSlice";
import { openRequestTojoinDialog } from "@pages/projectDashboard/dialog/RequestToJoin/store/requestToJoinSlice";
import * as yup from "yup";
import useStyles from "./styles";

const useProjectMemberDialog = (props) => {
  const { displayDefaultConfirmation } = useConfirmationService();
  const inputRef = useRef(null);
  const { t } = useTranslation();
  const { instance } = useMsal();
  const dispatch = useDispatch();
  const { urlProjectId } = useParams();
  const classes = useStyles();
  const mediaQuery = useMediaQuery('(min-width:800px)');

  //css for desktop mode view.
  const viewFrameDesktop = {
    unApproveContainer: classes.unApprovedMemberContainer_ForDesktop,
    buttonContainer: classes.memberProjectButtonContainer_ForDesktop,
    inputContainer: classes.memberProjectInputContainer_ForDesktop,
    inputContainerUapp: classes.memberProjectInputContainer_ForDesktop_Uapp,
    buttonContainerUapp: classes.memberProjectButtonContainer_ForDesktop_Uapp,
    inputHeaderContainer: classes.memberProjectInputHeaderContainer_ForDesktop,
    userProfileHeader: classes.header_userProfile_ForDesktop,
    userRoleDescHeader: classes.header_userRoleDescription_ForDesktop,
    userProjectRoleHeader: classes.header_userProjectRole_ForDesktop,
    userProfile: classes.field_userProfile_ForDesktop,
    userProfileUapp: classes.field_userProfile_ForDesktop_Uapp,
    userNoteUapp: classes.field_userNote_ForDesktop_Uapp,
    userButtonSection: classes.field_buttonSection_ForDesktop_Uapp,
    userProfilePic: classes.field_userProfile_icon_ForDesktop,
    userProfileName: classes.field_userProfile_Name_ForDesktop,
    userDescription: classes.field_userRoleDescription_ForDesktop,
    userDescriptionUapp: classes.field_userRoleDescription_ForDesktop_Uapp,
    userRole: classes.field_userProjectRole_ForDesktop,
    userRoleUapp: classes.field_userProjectRole_ForDesktop_Uapp,
    searchAddMember: classes.searchAddMemberButton_ForDesktop,
    dropdownReadonly: classes.field_dropdownValues_readOnly,
    inputValuesReadOnly: classes.field_inputValues_readOnly,
    searchNoResultFound: classes.noResultFound,
    approveButton: classes.approve_button_Uapp,
    rejectButton: classes.reject_button_Uapp
  };

  //css for mobile mode view.
  const viewFrameMobile = {
    inputContainer: classes.memberProjectInputContainer_ForMobile,
    userProfile: classes.field_userProfile_ForMobile,
    userProfilePic: classes.field_userProfile_icon_ForMobile,
    userProfileName: classes.field_userProfile_Name_ForMobile,
    userDescription: classes.field_userRoleDescription_ForMobile,
    userRole: classes.field_userProjectRole_ForMobile,
  };

  const [expanded, setExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchBoxText, setSearchBoxText] = useState("");
  const [filteredResult, setFilteredResult] = useState();
  const [openAddMember, setOpenAddMember] = useState(false);
  const [addMemberSuggestionList, setAddMemberSuggestionList] = useState();
  const [searchAllMember, setSearchAllMember] = useState("");
  const [memberList, setMemberList] = useState([]);
  const [memberRoleDetails, setMemberRoleDetails] = useState([]);
  const [isLastOwnerRemoved, setIsLastOwnerRemoved] = useState(false);
  const [errorMessage, setErrorMessage] = useState();
  const [memberDialogCss, setMemberDialogCss] = useState(viewFrameDesktop);
  const [addedMemberRoleDetails, setAddedMemberRoleDetails] = useState([]);
  const [searchedMemberRoleDetails, setSearchedMemberRoleDetails] = useState([]);
  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const [addProjectMember] = useMutation(ADD_PROJECT_MEMBER_ROLE)
  const [getProjectMemberRole] = useLazyQuery(GET_PROJECT_MEMBER_ROLE, { fetchPolicy: 'no-cache' });
  const [unapprovedMemberList, setUnapprovedMemberList] = useState([]);

  const isDirty = useSelector((state) => state?.projectDetailsSaveInfo?.isMemberDialogDirty);
  const accountId = instance?.getActiveAccount()?.localAccountId;
  const isAddToJoinButtonShow = memberList.find(member => { return member.user_id === accountId && member.project_members_request_status === null }) === undefined;
  const isAddToJoinReqPending = memberList.find(member => { return member.user_id === accountId && member.project_members_request_status === "PendingApproval" }) === undefined;
  const isArchivedProject = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === projectStatus?.Archived.toUpperCase());

  let schemaDetails = {};
  addedMemberRoleDetails.forEach((element) => {
    schemaDetails[PROJECTROLEDROPDOWN + element?.user_id] = yup
      .string()
      .required(t("SelectProjectRole"))
    schemaDetails[ROLEDESCRIPTIONVALUE + element?.user_id] = yup
      .string()
      .max(50, t("RoleDescriptionErrorMsg"));
  });

  unapprovedMemberList.forEach((element) => {
    schemaDetails[PROJECTROLEDROPDOWN + element?.user_id] = yup
      .string()
      .required(t("SelectProjectRole"))
    schemaDetails[ROLEDESCRIPTIONVALUE + element?.user_id] = yup
      .string()
      .max(50, t("RoleDescriptionErrorMsg"));
  });


  const schema = yup.object().shape(schemaDetails);

  const {
    handleSubmit,
    formState: { errors },
    control,
    setValue,
    reset
  } = useForm({
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    getInitialMembersInProject();
  }, [])

  useEffect(() => {
    const contanerView = mediaQuery ? viewFrameDesktop : viewFrameMobile;
    setMemberDialogCss(viewFrameDesktop);
  }, []);

  const onError = (errors) => {
    const error = Object.keys(errors).length;
    if (error) {
      searchValueMemberChange("")
    };
  };

  const onSubmit = () => {
    if (isDirty) {
      updateProjectMembers();
    };
  };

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

  const checkReadOnlyMode = () => {
    if(isLastOwnerRemoved){
      return false;
    };
    const findProjectRole = memberRoleDetails?.find(member => member?.user_id === accountId) || addedMemberRoleDetails?.find(member => member?.user_id === accountId)
    const loggedInMember = findProjectRole ? findProjectRole?.project_role : null
    return loggedInMember === VIEWER || loggedInMember === EDITOR || loggedInMember === null || isArchivedProject;
  }


  const updateProjectRole = (value, role, index) => {
    const checkOwnerCount = memberRoleDetails.filter(member => member?.project_role === OWNER).length;
    const findProjectRole = memberRoleDetails?.find(member => member?.user_id === accountId) || addedMemberRoleDetails?.find(member => member?.user_id === accountId)
    const loggedInMember = findProjectRole ? findProjectRole?.project_role : null
    if (role.project_role === OWNER && checkOwnerCount === 1 || loggedInMember === OWNER) {
      setIsLastOwnerRemoved(true);
    }
    const updatedList = memberRoleDetails;
    updatedList[index].project_role = value
    setMemberRoleDetails(updatedList);
    dispatch(setIsMemberDialogDirty(true))
  }

  const updateProjectRoleDes = (value, index) => {
    let updatedList = [...memberRoleDetails];
    updatedList[index].role_desc = value;
    setMemberRoleDetails(updatedList);
    dispatch(setIsMemberDialogDirty(true))
  }

  const getNewFilteredResult = (labelAddResults, input) => {
    return labelAddResults?.filter(user =>
      user?.displayName?.toLowerCase().includes(input?.toLowerCase()) || user?.mail?.toLowerCase().includes(input?.toLowerCase()))
  }

  const getSearchedUserResult = (newFilteredResults, existingUsersIds) => {
    return newFilteredResults?.filter(user => !existingUsersIds?.includes(user.id))
  }

  const handleSearch = () => {
    getToken(instance, utilityServiceApiRequest).then((data) => {
      const token = data?.accessToken;
      getAllProjectRoles(token)
        .then((res) => {
          setAddMemberSuggestionList(res)
        })
    })
  }

  const updateProjectMembers = () => {
    addProjectMember({
      variables: {
        "p_project": {
          "project_id": urlProjectId,
          "members": addedMemberRoleDetails
        }
      }
    }).then(res => {
      displaySuccessSnackBar(t('ProjectRoleAdded'));
      props?.closeMemberDialog();
      dispatch(setIsMemberDialogDirty(false))
    })
      .catch((error) => {
        setErrorMessage(error?.message)
      });
  }

  const approvedRejectRequestHandler = (userId, status) => {
    const memberList = [...unapprovedMemberList];
    let updatedList = memberList.filter(role => role?.user_id !== userId);
    setUnapprovedMemberList(updatedList);
    const member = memberList.find(role => role?.user_id === userId);
    let addedMemberList = [...addedMemberRoleDetails];
    if(status === "approved"){
      member["request_status"] = "approved";
      addedMemberList.unshift(member);
      setMemberRoleDetails([...addedMemberList]);
    }else{
      member["request_status"] = "rejected";
      addedMemberList.push(member);
    };
    setAddedMemberRoleDetails(addedMemberList);
    dispatch(setIsMemberDialogDirty(true));
  };

  const unapprovedRoleDescriptionChangeHandler = (value, index) => {
    let updatedList = [...unapprovedMemberList];
    updatedList[index].role_desc = value;
    setUnapprovedMemberList(updatedList);
    dispatch(setIsMemberDialogDirty(true));
  };

  const unapproveProjectRoleChangeHandler = (value, role, index) => {
    const checkOwnerCount = unapprovedMemberList.filter(member => member?.project_role === OWNER).length;
    const findProjectRole = unapprovedMemberList?.find(member => member?.user_id === accountId);
    const loggedInMember = findProjectRole ? findProjectRole?.project_role : null
    if (role.project_role === OWNER && checkOwnerCount === 1 || loggedInMember === OWNER) {
      setIsLastOwnerRemoved(true);
    }
    const updatedList = unapprovedMemberList;
    updatedList[index].project_role = value;
    setUnapprovedMemberList(updatedList);
    dispatch(setIsMemberDialogDirty(true));
  }

  const getInitialMembersInProject = () => {
    setIsLoading(true)
    getProjectMemberRole({
      variables: {
        projectid: urlProjectId
      }
    }, {
      fetchPolicy: 'network-only'
    }).then((res) => {
      const memberRoles = res?.data?.fn_get_all_project_members[0]?.project_member?.p_project?.members;
      const getApprovedMembers = memberRoles.filter((member) => member?.project_members_request_status === null);
      getApprovedMembers?.length && getApprovedMembers?.map((role) => {
        setValue((PROJECTROLEDROPDOWN + role?.user_id), role?.project_role, { shouldValidate: false })
      });
      const getUnapprovedMembers = memberRoles.filter((member) => member?.project_members_request_status === "PendingApproval").map((role, index) => {
        setValue((PROJECTROLEDROPDOWN + role?.user_id), role?.project_role, { shouldValidate: false });
        return {...role, ["id"]: index};
      });
      setUnapprovedMemberList([...getUnapprovedMembers]);
      const sortingResult = getOrderedList(getApprovedMembers);
      setMemberList(memberRoles);
      setMemberRoleDetails([...sortingResult]);
      setAddedMemberRoleDetails(sortingResult);
      setIsLoading(false);
    }).catch(() => {
      displayErrorSnackBar(t('FailedToGetMemberDetails'))
    })
  }

  const getNewAddedMemberList = (memberDetails) => {
    const restrictedRole = getRestrictedUsers(memberDetails)
    const newMember = {
      user_id: memberDetails?.id,
      role_desc: "",
      project_role: restrictedRole ? VIEWER : "",
      app_user: {
        given_name: memberDetails?.givenName,
        family_name: memberDetails?.surname,
        email_id: memberDetails?.mail
      },
      is_restricted_app_role: restrictedRole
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

  const getMembersSuggestions = (event) => {
    const input = event?.target?.value 
    if(input){
    setExpanded(true);
    }
    setExpanded(false)
  }

  const getRestrictedUsers = (memberDetails) => {
    return memberDetails?.roles?.length === 1 && memberDetails?.roles?.includes("Viewer")
  }


  const searchValueChange = (e, value) => {
    const input = e?.target?.value
    if (value !== "") {
      setExpanded(true)
      const existingUsersIds = addedMemberRoleDetails?.map(role => role.user_id)
      const newFilteredResults = getNewFilteredResult(addMemberSuggestionList?.data?.success, input)
      const seacrhedUserResult = getSearchedUserResult(newFilteredResults, existingUsersIds)
      setFilteredResult(seacrhedUserResult)
    }
    else {
      setExpanded(false)
    }
    setSearchAllMember(value)
  }

  const searchValueMemberChange = (value) => {
    const trimmedInput = value?.trim().toLowerCase();
    setSearchBoxText(value);
    if (trimmedInput !== "") {
      const searchExistingMember = addedMemberRoleDetails?.filter(user =>
        user?.app_user?.given_name?.toLowerCase().includes(trimmedInput?.toLowerCase()) ||
        user?.app_user?.family_name?.toLowerCase().includes(trimmedInput?.toLowerCase()) ||
        user?.app_user?.email_id?.toLowerCase().includes(trimmedInput?.toLowerCase()))
      setSearchedMemberRoleDetails(searchExistingMember)
    }
    else {
      setSearchedMemberRoleDetails([])
      setMemberRoleDetails(addedMemberRoleDetails)
    }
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
    searchValueMemberChange("")
    setSearchAllMember("")
    const newValue = getNewAddedMemberList(val);
    setValue((PROJECTROLEDROPDOWN + newValue?.user_id), newValue?.project_role, { shouldValidate: false })
    const newFilteredResult = [newValue, ...memberRoleDetails];
    setMemberRoleDetails(newFilteredResult);
    setAddedMemberRoleDetails(newFilteredResult);
    setExpanded(false)
    dispatch(setIsMemberDialogDirty(true))
  }

  const closeProjectMemberDialog = () => {
    if (isDirty) {
      displayDefaultConfirmation({ message: "OnCancelConfimationMessage", onSubmitCallBackFn:() => { props?.closeMemberDialog();} })
    } else {
      props?.closeMemberDialog();
      reset();
    }
  }

  const openJoinProjectDialogHandler = () => {
    props?.closeMemberDialog();
    dispatch(openRequestTojoinDialog({projectId: urlProjectId}));
  };

  const onAddMemberClick = () => {
    setOpenAddMember(true)
    handleSearch();
  }


  const onRemoveMemberClick = (role) => {
    if(role?.project_members_request_status === "PendingApproval"){
      const getUnapprovedMembers = [...unapprovedMemberList];
      getUnapprovedMembers.splice(role.id, 0, role);
      setUnapprovedMemberList([...getUnapprovedMembers]);
    };
    const checkOwnerCount = memberRoleDetails.filter(member => member?.project_role === OWNER).length;
    const findProjectRole = memberRoleDetails?.find(member => member?.user_id === accountId) || addedMemberRoleDetails?.find(member => member?.user_id === accountId)
    const loggedInMember = findProjectRole ? findProjectRole?.project_role : null
    if (role.project_role === OWNER && checkOwnerCount === 1 || loggedInMember === OWNER) {
      setIsLastOwnerRemoved(true);
    }
    const removedMemberDetails = memberRoleDetails?.filter(user =>
      user?.user_id !== role?.user_id)
    setMemberRoleDetails(removedMemberDetails)
    setAddedMemberRoleDetails(removedMemberDetails)
    dispatch(setIsMemberDialogDirty(true))
  }

  const getAccess = () => {
    const url = import.meta.env.REACT_APP_NEW_USER_ACCESS;
    window.open(
      url,
      "_blank"
    )
  }

  return {
    control,
    inputRef,
    onError,
    onSubmit,
    setValue,
    parseStatus,
    handleSubmit,
    parseStatusMessage,
    //Exporting states & variables
    expanded,
    isLoading,
    setExpanded,
    errorMessage,
    searchBoxText,
    openAddMember,
    filteredResult,
    searchAllMember,
    memberDialogCss,
    memberRoleDetails,
    isAddToJoinButtonShow,
    isAddToJoinReqPending,
    isArchivedProject,
    searchedMemberRoleDetails,
    unapprovedMemberList,
    //Exporting Functions
    getAccess,
    onAddMemberClick,
    searchValueChange,
    updateProjectRole,
    checkReadOnlyMode,
    handleSelectedValue,
    updateProjectRoleDes,
    handleAutoSuggestion,
    getMembersSuggestions,
    searchValueMemberChange,
    closeProjectMemberDialog,
    onRemoveMemberClick,
    openJoinProjectDialogHandler,
    approvedRejectRequestHandler,
    unapproveProjectRoleChangeHandler,
    unapprovedRoleDescriptionChangeHandler
  };
}

export default useProjectMemberDialog;