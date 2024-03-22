import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useSnackBarService from "@core/utilities/useSnackBarService";
import { useDispatch, useSelector } from "react-redux";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client";
import { GET_ALL_STAGES, GET_PUBLISHED_STUDIES } from "@core/services/dataService/workSpace/queries";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { INVALID, VALID } from "@core/constants";
import { t } from "i18next";
import { UPDATE_PROJECT_STAGE } from "@core/services/dataService/projects/mutations";
import { loadProjectDetails } from "@pages/workflowManagement/components/store/workspaceSlice";
import { useNavigate } from 'react-router-dom';
import ROUTECONTANT from "@core/routeConstants";

const useSelectStageDialog = (props) => {
  const [selectedDropdownValue, setSelectedDropdownValue] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [openIsDirtyConfirmationWindow, setOpenIsDirtyConfirmationWindow] = useState(false);
  const Navigate = useNavigate();

  const { displayErrorSnackBar, displaySuccessSnackBar } = useSnackBarService();
  const projectInfo = useSelector(
    (state) => state.workspaceStore.selectedProject
  );
  const roles = useSelector((appSlice) => appSlice.appPrivileges);
  const { data } = useQuery(GET_ALL_STAGES);
  const [getPublishedStudyData] = useLazyQuery(GET_PUBLISHED_STUDIES, {fetchPolicy: 'no-cache'});
  const [publishedStudyData, setPublishedStudyData] = useState('');
  const [noteValue, setNoteValue] = useState('')
  const [updateProjectStage] = useMutation(UPDATE_PROJECT_STAGE);
  const dispatch = useDispatch();
  const allStagesData = data?.project_stages;

  useEffect(() => {
    fetchPublishedStudy();
  }, []);

  const fetchPublishedStudy = () => {
    getPublishedStudyData({
      variables: {
        projectId: projectInfo?.projectId,
      }
    },
    ).then((res) => {
      if(res) {
        setPublishedStudyData(res?.data)
      }
    });
  }
  /**
   * Form Validation schema
   */
  let schemaDetails = {
    stageListValues: yup
      .string()
      .required(t('StageDropdownErrorMsg')),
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

    const handleCancelButton = () => {
      if(isDirty) {
        setOpenIsDirtyConfirmationWindow(true);
      } else {
        props.setOpenStageWindow(false);
      }
    }

    const onSubmit = () => {
      updateProjectStage({
        variables:{
          "projectid": projectInfo?.projectId,
          "stagename": selectedDropdownValue,
          "remarks": noteValue
        }
      }).then(res => {
        if(res?.data) {
          if(res?.data?.fn_update_project_stage[0]?.stage) {
            displaySuccessSnackBar(t('StageUpdatedSuccessMsg'));
            props.setOpenStageWindow(false);
            dispatch(
              loadProjectDetails({
                projectId: projectInfo?.projectId,
                groupName: res?.data?.fn_update_project_stage[0]?.stage,
                studyName: projectInfo?.studyName,
                projectName: projectInfo?.projectName,
                studies: projectInfo?.studies,
                projectStatus: projectInfo?.projectStatus,
                shortName: projectInfo?.shortName,
                visibility: projectInfo?.visibility,
                projectStage: res?.data?.fn_update_project_stage[0]?.project_stage
              })
            );
            const selectedGroup = res?.data?.fn_update_project_stage[0]?.stage;
            Navigate(`/${ROUTECONTANT.ProjectLanding}/${projectInfo?.projectId}/${selectedGroup}`);
          } else {
            displayErrorSnackBar(t('StageUpdateFailedMsg'));
            props.setOpenStageWindow(false);
          }
        }
      }).catch((error) => {
        displayErrorSnackBar(t('StageUpdateFailedMsg'));
        props.setOpenStageWindow(false);
      })
    }

    const handleSelection = (value) => {
      setIsDirty(true);
      setSelectedDropdownValue(value);
    }

    const parseStatus = (name) => {
      return errors?.[name] ? INVALID : VALID;
    };

    const parseStatusMessage = (name) => {
      // Return the error message if it exists, or an empty string if there is no error.
      return errors?.[name]?.message || '';
    };

    const handleOKClick = () => {
      props.setOpenStageWindow(false);
    }
    return {
        handleCancelButton,
        projectInfo,
        allStagesData,
        handleSubmit,
        onSubmit,
        setValue,
        errors,
        selectedDropdownValue,
        setSelectedDropdownValue,
        handleSelection,
        control,
        parseStatus,
        parseStatusMessage,
        openIsDirtyConfirmationWindow,
        setOpenIsDirtyConfirmationWindow,
        handleOKClick,
        setIsDirty,
        roles,
        publishedStudyData,
        setNoteValue
    }
}

export default useSelectStageDialog;