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
import { DELETE_TEMP, EDIT_TEMPLATE } from "@core/services/dataService/workSpace/mutations";
import { GETTEMPLATE } from "@core/services/dataService/workSpace/queries";
import useSnackBarService from '@core/utilities/useSnackBarService';
import {DELETE_EDIT_PUBLIC_TEMPLATE,PENDING} from '@core/constants';

const usePredefinedTemplate = () => {
  const dispatch = useDispatch();
  const { urlProjectId } = useParams();
  const showTemplatePopup = useSelector((appStore) => appStore.predefinedTemplatesStore.showTemplatePopup);
  const selectedStudyId = useSelector((appStore) => appStore.predefinedTemplatesStore.selectedStudyId);
  const predefinedTemplates = useSelector((appStore) => appStore.predefinedTemplatesStore.predefinedTemplates);
  const canCancel = useSelector((appStore) => appStore.predefinedTemplatesStore.canCancel);
  const isProjectArchived = useSelector((state) => state.workspaceStore.selectedProject?.projectStatus === 'ARCHIVED');
  const getPrivilegesData = useSelector((appSlice) => appSlice.appPrivileges);
  const [fetchTemplate] = useLazyQuery(GETTEMPLATE, { fetchPolicy: "no-cache" });
  const [deleteTemplate] = useMutation(DELETE_TEMP);
  const [editTemplate] = useMutation(EDIT_TEMPLATE);
  const uid = uuidv4();

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [displayTemplateError, setDisplayTemplateError] = useState(false);
  const [defaultClicked, setDefaultClicked] = useState(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [enable, setEnable] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [showData,setShowData] = useState()
  const [editTemplatePopup,setEditTemplatePopup] = useState(false)
  const [isEdit,setIsEdit] = useState(false)
  const [inputChanged,setInputChanged] = useState(showData?.template_name);
  const [desChanged,setDesChanged] = useState(showData?.template_desc);
  const [isPublicChanged,setIsPublicChanged] = useState(showData?.is_public_template);
  const [previousValueID,setPreviousValueID] = useState(-1);
  const [isRequestApprove,setIsRequestApprove] = useState(PENDING)
  const {displaySuccessSnackBar} = useSnackBarService();
  const disabled = getPrivilegesData.application[0].privileges.includes(DELETE_EDIT_PUBLIC_TEMPLATE)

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
  }, [showTemplatePopup, isDelete,isEdit]);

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
    setPreviousValueID(-1);
  };

  const resetStates = () => {
    setSelectedTemplate(null);
    setDisplayTemplateError(false);
  };

  const handleDelete = async () => {
    await deleteTemplate({ variables: { template_id: selectedTemplate } })
      .then(({ data }) => {
        displaySuccessSnackBar(t("TemplateDeleted"));
        setIsDelete(true);
      });
    setEnable(false);
    setIsDelete(false);
    setSelectedTemplate(null); 
    setPreviousValueID(null); 
  };

  const {displayErrorSnackBar} = useSnackBarService();
  const onSubmit = () => {
     if (inputChanged === '' || desChanged === ''){
      setEditTemplatePopup(true);
    } else {
      editTemplate({ 
        variables: 
        {
          "templateId": showData?.template_id,
           "templateName": inputChanged,
           "templateDesc": desChanged,
           "isPublic": isPublicChanged,
           "studyId": showData?.study_id,
           "isRequestApprove": isRequestApprove,
         }
        }).then(res => {
        if(res?.data){
        displaySuccessSnackBar(t("TemplateUpdated"));
        setEditTemplatePopup(false);
        setIsEdit(true);
        setPreviousValueID(-1);
        }
      }).catch(error => {
          displayErrorSnackBar(error?.message);
      }
        )
      setIsEdit(false);
    }
  };

  const handleClick = (event, item,value) => {
    event.preventDefault();
    if (item.id === 1) {
      setEnable(true);
    }
    if (item.id === 0){
      setEditTemplatePopup(true);
      setShowData(value);
      setInputChanged(value.template_name);
      setDesChanged(value.template_desc);
      setIsPublicChanged(value.is_public_template);
    }
  };

  const handleClose = () => {
    setEnable(false);
    setEditTemplatePopup(false);
    setPreviousValueID(-1);
  };

  const handleToggle = (e,index)=>{
     e.preventDefault();
     e.stopPropagation();
     if(previousValueID === -1){
     setPreviousValueID(index);
     } else if(previousValueID === index){
      setPreviousValueID(-1);
      } else {
      setPreviousValueID(index);
     }
  }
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
    handleClose,
    onSubmit,
    setEditTemplatePopup,
    editTemplatePopup,
    setShowData,
    showData,
    handleToggle,
    setInputChanged,
    setDesChanged,
    setIsPublicChanged,
    disabled,
    previousValueID,
    setPreviousValueID,
    setIsRequestApprove
  };
};

export default usePredefinedTemplate;
