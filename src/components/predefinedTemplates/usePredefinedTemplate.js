import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useParams } from "react-router-dom";
import { t } from "i18next";
import { v4 as uuidv4 } from 'uuid';
import { 
  loadPredefinedTemplates, 
  createBlankWorkspace, 
  createTemplateWorkspace, 
  resetTemplates 
} from "./store/predefinedTemplatesSlice";
import { DELETE_TEMP } from "@core/services/dataService/workSpace/mutations";
import { GETTEMPLATE } from "@core/services/dataService/workSpace/queries";

const usePredefinedTemplate = () => {
  const dispatch = useDispatch();
  const { urlProjectId } = useParams();
  const showTemplatePopup = useSelector((appStore) => appStore.predefinedTemplatesStore.showTemplatePopup);
  const selectedStudyId = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedStudyId);
  const predefinedTemplates = useSelector((appStore) => appStore.predefinedTemplatesStore.predefinedTemplates);
  const canCancel = useSelector((appStore) => appStore.predefinedTemplatesStore.canCancel);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === 'ARCHIVED');
  const [fetchTemplate] = useLazyQuery(GETTEMPLATE, { fetchPolicy: "no-cache" });
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [displayTemplateError, setDisplayTemplateError] = useState(false);
  const [defaultClicked, setDefaultClicked] = useState(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [enable, setEnable] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [deleteTemplate] = useMutation(DELETE_TEMP);
  const uid = uuidv4();

  useEffect(() => {
    return () => {
      setDefaultClicked(null);
    };
  }, [showTemplatePopup]);

  useEffect(() => {
    if (showTemplatePopup) {
      setLoadingTemplates(true);
      fetchTemplate({
        variables: {
          studyid: selectedStudyId,
          projectid: urlProjectId
        },
      },
      { fetchPolicy: "network-only" })
      .then((res) => {
        if (res) {
          setLoadingTemplates(false);
          if (res?.data) {
            dispatch(loadPredefinedTemplates(res?.data?.fn_get_predefined_templates));
          }
        }
      })
      .catch((error) => {
        setLoadingTemplates(false);
      });
    }
  }, [showTemplatePopup, isDelete]);

  const onCreateBlankClick = () => {
    dispatch(createBlankWorkspace());
  };

  const onCreateClick = () => {
    if (selectedTemplate) {
      dispatch(createTemplateWorkspace(selectedTemplate));
    } else if (defaultClicked === t("BlankCanvas")) {
      onCreateBlankClick();
    } else {
      setDisplayTemplateError(true);
    }
  };

  const onCancelClick = () => {
    dispatch(resetTemplates());
    resetStates();
  };

  const resetStates = () => {
    setSelectedTemplate(null);
    setDisplayTemplateError(false);
  };

  const handleDelete = async () => {
    await deleteTemplate({ variables: { template_id: selectedTemplate } })
      .then(({ data }) => {
        setIsDelete(true);
      });
    setEnable(false);
    setIsDelete(false);
  };

  const handleClick = (event, item) => {
    if (item.id === 1) {
      setEnable(true);
    }
  };

  const handleClose = () => {
    setEnable(false);
  };

  return {
    selectedTemplate,
    setSelectedTemplate,
    displayTemplateError,
    setDisplayTemplateError,
    defaultClicked,
    setDefaultClicked,
    loadingTemplates,
    enable,
    setEnable,
    onCreateClick,
    onCancelClick,
    showTemplatePopup,
    predefinedTemplates,
    canCancel,
    isProjectArchived,
    uid,
    handleDelete,
    handleClick,
    handleClose
  };
};

export default usePredefinedTemplate;
