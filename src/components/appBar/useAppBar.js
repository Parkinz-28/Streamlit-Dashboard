import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "../../core/routeConstants";
import { handleLogout } from "../../core/services/authService/authService";
import { useMsal } from "@azure/msal-react";
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { setProjectIconClick, setWorkSpaceMsg } from "../../pages/workflowManagement/useWorkspaceManagementSlice";
import { useLazyQuery, useQuery } from "@apollo/client";
import { GET_PROJECT_SELECTED_STUDIES, GET_WORKSPACE_DETAIL } from "../../core/services/dataService/workSpace/queries";
import { CLICK_AWAY, SUCCESS, ERROR } from "../../core/constants";

const useAppBar = () => {
  const location = useLocation();
  const Navigate = useNavigate();
  const { instance } = useMsal();
  const userDetails = instance.getActiveAccount();
  const userNameInfo = userDetails?.name.split(' ');
  const given_name = userNameInfo[0];
  const family_name = userNameInfo[1];
  const value = { user_id: userDetails?.idTokenClaims?.oid, given_name: given_name, family_name: family_name };
  const userInfo = { 'value': value, 'name': userDetails?.name, 'userName': userDetails?.username }
  const [anchorEl, setAnchorEl] = useState(null);
  const [projectNavColor, setProjectNav] = useState(false);
  const workSpaceSliceInfo = useSelector((workspaceManagementSlice) => workspaceManagementSlice.workSpaceSaveInfo);
  let param = location.pathname.split('/');
  const isWorkspacePage = param[1] === ROUTECONTANT.WORKSPACE ? true : false
  const dispatch = useDispatch();
  const [openSnack, setOpenSnack] = useState(false);
  const [snackMessage, setSnackMessage] = useState("");
  const [variant, setVariant] = useState("default");
  const [getWorkspaceData] = useLazyQuery(GET_WORKSPACE_DETAIL, { fetchPolicy: 'no-cache' });
  const [projectDetail, setProjectName] = useState();
  const { data: selectedStudies, loading: studiesLoading } = useQuery(GET_PROJECT_SELECTED_STUDIES, {
    variables: {
      project_id: param[2]
    }
  });
  /**
   * Redirect to home page
   */
  useEffect(() => {
    if (workSpaceSliceInfo.showWorkSpaceMsg) {
      setOpenSnack(true);
      if (workSpaceSliceInfo.variant === SUCCESS) {
        setVariant(SUCCESS);
      }
      if (workSpaceSliceInfo.variant === ERROR) {
        setVariant(ERROR);
      }
      setSnackMessage(workSpaceSliceInfo.workSpaceMsg);
    }
  }, [workSpaceSliceInfo.showWorkSpaceMsg])

  const onHome = () => {
    setProjectNav(true);
    if (!workSpaceSliceInfo.isWorkSpaceSavedOrNot) {
      dispatch(setProjectIconClick(true));
    } else {
      Navigate(`/${ROUTECONTANT.PROJECT}`)
    }
  };
  const handleSnackClose = (event, reason) => {
    if (reason === CLICK_AWAY) return;
    setOpenSnack(false);
    dispatch(setWorkSpaceMsg({ workSpaceMsg: '', showWorkSpaceMsg: false, variant: '' }));
  };
  useEffect(() => {
    let param = location.pathname.split('/');
    if (param[1] === ROUTECONTANT.PROJECT || param[1] === '') {
      setProjectNav(true);
    }
  }, [projectNavColor]);

  const projectId = param[2]
  useEffect(() => {
    setProjectName();
    if (selectedStudies && !studiesLoading) {
      const id = []
      selectedStudies?.project[0]?.selected_studies?.map((data) => {
        selectedStudies?.study?.map((studyData, index) => {
          if (data === studyData.study_id) {
            id.push(studyData.study_id);
          }
        })
      });

      getWorkspaceData({
        variables: {
          projectid: projectId,
          stageName: param[3],
          studyid: id[0]
        }
      },
        {
          fetchPolicy: 'network-only'
        }).then((res) => {
          if (res) {
            setProjectName(res?.data?.workspace[0]?.project);
          }
        });
    }

  }, [studiesLoading, selectedStudies]);


  /**
   * Redirect to study managment page
   */
  const onStudy = () => {
    setProjectNav(false);
    Navigate(`/${ROUTECONTANT.STUDY}`);
  }

  const onLogout = () => {
    handleLogout(instance);
    Navigate(`/${ROUTECONTANT.LOGIN}`);
  }

  const onProfile = (event) => {
    setAnchorEl(event.currentTarget);
  };

  /**
   * Redirect to Role Management page
   */
  const onRoleNavigate = () => {
    setProjectNav(false);
    Navigate(`/${ROUTECONTANT.ROLE}`)
  };
  return {variant, snackMessage, openSnack, handleSnackClose, anchorEl, isWorkspacePage, projectNavColor, onHome, onStudy, onProfile, onLogout, setAnchorEl, setProjectNav, onRoleNavigate, userInfo, projectDetail}
};

export default useAppBar;
