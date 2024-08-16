import { useEffect, useState, useCallback } from "react";
import { ALL_TEMPLATE_DATA } from "@core/services/dataService/studyManagement/queries";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useDispatch, useSelector } from "react-redux";
import { DELETE_EDIT_PUBLIC_TEMPLATE } from '@core/constants';
import { DELETE_TEMP, EDIT_TEMPLATE } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from '@core/utilities/useSnackBarService';
import { t } from "i18next";

function useTemplateMain() {
  const [state, setState] = useState({
    navValue: 4,
    userSelectedNav: undefined,
    allStudies: [],
    initialLoadTemplates: [],
    allTemplates: [],
    editTemplatePopup: false,
    enable: false,
    displayTemplateError: false,
    previousValueID: -1,
    showData: null,
    inputChanged: '',
    desChanged: '',
    isPublicChanged: false,
    selectedTemplate: null,
    isDelete: false,
    isEdit: false,
    isLoading: false
  });

  const getPrivilegesData = useSelector((appSlice) => appSlice?.appPrivileges);
  const canCancel = useSelector((appStore) => appStore?.predefinedTemplatesStore?.canCancel);
  const dispatch = useDispatch();
  const disabled = getPrivilegesData?.application[0]?.privileges?.includes(DELETE_EDIT_PUBLIC_TEMPLATE);
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();

  const [editTemplate] = useMutation(EDIT_TEMPLATE);
  const [deleteTemplate] = useMutation(DELETE_TEMP);
  const [fetchTemplateData, { called }] = useLazyQuery(ALL_TEMPLATE_DATA, { fetchPolicy: "no-cache" });

  // Fetch template data
  useEffect(() => {
    const fetchData = async () => {
      setState(prevState => ({ ...prevState, isLoading: true }));
      try {
        const res = await fetchTemplateData({ fetchPolicy: "network-only" });
        if (res?.data) {
          const filterStudyId = state.userSelectedNav ?? res.data.study[0]?.study_id;
          setState(prevState => ({
            ...prevState,
            allStudies: res?.data?.study,
            initialLoadTemplates: res?.data?.predefined_template,
            allTemplates: res?.data.predefined_template?.filter(data => data?.study_id === filterStudyId),
            isLoading: false
          }));
        }
      } catch (error) {
        console.log(error);
        setState(prevState => ({ ...prevState, isLoading: false }));
      }
    };

    if (!state.editTemplatePopup) {
      fetchData();
    }
  }, [state.isDelete, state.isEdit, state.userSelectedNav, fetchTemplateData, state.editTemplatePopup]);

  // Handle study change
  const onChangeStudies = useCallback((studyId) => {
    const specificStudyData = state?.initialLoadTemplates?.filter(data => data?.study_id === studyId);
    setState(prevState => ({
      ...prevState,
      allTemplates: specificStudyData,
      navValue: studyId
    }));
  }, [state.initialLoadTemplates]);

  // Handle delete template
  const handleDelete = useCallback(async () => {
    try {
      await deleteTemplate({ variables: { template_id: state.selectedTemplate } });
      displaySuccessSnackBar(t("TemplateDeleted"));
      setState(prevState => ({ ...prevState, isDelete: true, enable: false, selectedTemplate: null, previousValueID: -1 }));
      setState(prevState => ({ ...prevState, isDelete: false }));
    } catch (error) {
      displayErrorSnackBar(error.message);
    }
  }, [deleteTemplate, state.selectedTemplate, displaySuccessSnackBar, displayErrorSnackBar]);

  // Handle close actions
  const handleClose = useCallback(() => {
    setState(prevState => ({ ...prevState, enable: false, editTemplatePopup: false, previousValueID: -1 }));
  }, []);

  // Handle cancel action
  const onCancelClick = useCallback(() => {
    dispatch(resetTemplates());
    setState(prevState => ({ ...prevState, previousValueID: -1 }));
  }, [dispatch]);

  // Handle item click for edit/delete
  const handleClick = useCallback((event, item, value) => {
    event.preventDefault();
    setState(prevState => ({
      ...prevState,
      userSelectedNav: prevState.navValue,
      ...(item.id === 1 ? {
        enable: true,
        selectedTemplate: value.template_id
      } : {
        editTemplatePopup: true,
        showData: value,
        inputChanged: value.template_name,
        desChanged: value.template_desc,
        isPublicChanged: value.is_public_template
      })
    }));
  }, [state.navValue]);

  // Handle toggle action
  const handleToggle = useCallback((e, index) => {
    e.preventDefault();
    e.stopPropagation();
    setState(prevState => ({
      ...prevState,
      previousValueID: prevState.previousValueID === index ? -1 : index
    }));
  }, [state.previousValueID]);

  // Handle template update submission
  const onSubmit = useCallback(() => {
    if (!state.inputChanged || !state.desChanged) {
      setState(prevState => ({ ...prevState, editTemplatePopup: true }));
    } else {
      editTemplate({
        variables: {
          templateId: state.showData.template_id,
          templateName: state.inputChanged,
          templateDesc: state.desChanged,
          isPublic: state.isPublicChanged,
          studyId: state.showData.study_id
        }
      }).then(res => {
        if (res?.data) {
          displaySuccessSnackBar(t("TemplateUpdated"));
          setState(prevState => ({
            ...prevState,
            editTemplatePopup: false,
            isEdit: true,
            previousValueID: -1
          }));
          setState(prevState => ({ ...prevState, isEdit: false }));
        }
      }).catch(error => displayErrorSnackBar(error?.message));
    }
  }, [editTemplate, state.inputChanged, state.desChanged, state.isPublicChanged, state.showData, displaySuccessSnackBar, displayErrorSnackBar]);

  return {
    navValue: state.navValue,
    onChangeStudies,
    allStudies: state.allStudies,
    allTemplates: state.allTemplates,
    editTemplatePopup: state.editTemplatePopup,
    setEditTemplatePopup: (value) => setState(prevState => ({ ...prevState, editTemplatePopup: value })),
    enable: state.enable,
    setEnable: (value) => setState(prevState => ({ ...prevState, enable: value })),
    handleDelete,
    handleClose,
    displayTemplateError: state.displayTemplateError,
    setDisplayTemplateError: (value) => setState(prevState => ({ ...prevState, displayTemplateError: value })),
    canCancel,
    onCancelClick,
    handleClick,
    previousValueID: state.previousValueID,
    setPreviousValueID: (value) => setState(prevState => ({ ...prevState, previousValueID: value })),
    handleToggle,
    disabled,
    onSubmit,
    showData: state.showData,
    setInputChanged: (value) => setState(prevState => ({ ...prevState, inputChanged: value })),
    setIsPublicChanged: (value) => setState(prevState => ({ ...prevState, isPublicChanged: value })),
    setDesChanged: (value) => setState(prevState => ({ ...prevState, desChanged: value })),
    setSelectedTemplate: (value) => setState(prevState => ({ ...prevState, selectedTemplate: value }))
  };
}

export default useTemplateMain;
