import { useEffect, useState, useCallback, useRef } from "react";
import { ALL_TEMPLATE_DATA } from "@core/services/dataService/studyManagement/queries";
import { useLazyQuery, useMutation } from "@apollo/client";
import { useDispatch, useSelector } from "react-redux";
import { DELETE_EDIT_PUBLIC_TEMPLATE, RECENT, ALPHABATICAL, TEMPLATE_SORT_PREFERENCE, EDIT_TEMPLATE_POPUP, DELETE_TEMPLATE_POPUP, PENDING } from '@core/constants';
import { DELETE_TEMP, EDIT_TEMPLATE } from "@core/services/dataService/workSpace/mutations";
import useSnackBarService from '@core/utilities/useSnackBarService';
import { t } from "i18next";

function useTemplateMain() {

  const templateSortingDropdownOptions = [
    { label: t("Recent"), value: RECENT, selected: true },
    { label: t("Alphabetical"), value: ALPHABATICAL, selected: false }
  ];

  const getSortingOptionFromLocalStorage = () => {
    return localStorage.getItem(TEMPLATE_SORT_PREFERENCE) || t("Recent");
  };

  const setLocalStorageForSorting = () => {
    let newArr = [];
    templateSortingDropdownOptions?.forEach(option => {
      if (option?.value === getSortingOptionFromLocalStorage()) {
        newArr.push({ ...option, selected: true });
      } else {
        newArr.push({ ...option, selected: false });
      }
    });

    return newArr;
  }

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
    isLoading: false,
    search: "",
    selectedSortOption: setLocalStorageForSorting(),
    isRequestApprove: PENDING
  });

  const getPrivilegesData = useSelector((appSlice) => appSlice?.appPrivileges);
  const canCancel = useSelector((appStore) => appStore?.predefinedTemplatesStore?.canCancel);
  const dispatch = useDispatch();
  const disabled = getPrivilegesData?.application[0]?.privileges?.includes(DELETE_EDIT_PUBLIC_TEMPLATE);
  const { displaySuccessSnackBar, displayErrorSnackBar } = useSnackBarService();
  const containerRef = useRef(null);

  const [editTemplate] = useMutation(EDIT_TEMPLATE);
  const [deleteTemplate] = useMutation(DELETE_TEMP);
  const [fetchTemplateData] = useLazyQuery(ALL_TEMPLATE_DATA, { fetchPolicy: "no-cache" });

  // Fetch template data
  useEffect(() => {
    const fetchData = async () => {
      setLoadingState(true);
      try {
        const res = await fetchTemplateData();
        if (res?.data) {
          handleResponseData(res.data);
        }
      } catch (error) {
        setLoadingState(false);
      }
    };

    if (!state.editTemplatePopup) {
      fetchData();
    }
  }, [state.isDelete, state.isEdit, state.userSelectedNav, fetchTemplateData]);

  useEffect(() => {
    if (state.userSelectedNav || state.navValue) {
      onChangeStudies(state.userSelectedNav ?? state.navValue);
    }
  }, [state.userSelectedNav, state.navValue, state.initialLoadTemplates]);

  // Function to set loading state
  const setLoadingState = (isLoading) => {
    setState(prevState => ({ ...prevState, isLoading }));
  };

  // Function to handle the response data
  const handleResponseData = (data) => {
    const filterStudyId = state.userSelectedNav ?? data.study[0]?.study_id;

    // Sort templates by updated_at, newest first
    const sortedTemplates = getSortTemplatesByLocalStorage(data.view_predefined_templates_management);
    setState(prevState => ({
      ...prevState,
      allStudies: data.study,
      initialLoadTemplates: filterTemplatesByStudyId(sortedTemplates, filterStudyId),
      allTemplates: filterTemplatesByStudyId(sortedTemplates, filterStudyId),
      isLoading: false,
    }));
  };

  const getSortTemplatesByLocalStorage = (templates) => {
    let sortBy = getSortingOptionFromLocalStorage();
    let sortedTemplates = [...templates];
    if (sortBy === ALPHABATICAL) {
     return sortedTemplates.sort((a, b) => a.template_name.localeCompare(b.template_name));
    } else if (sortBy === RECENT) {
     return sortedTemplates.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    }
  }


  // Function to filter templates by study_id
  const filterTemplatesByStudyId = (templates, studyId) => {
    return templates.filter(data => data?.study_id === studyId);
  };

  useEffect(() => {
      // Scroll the container to the top when templateData changes
      if (containerRef.current) {
          containerRef.current.scrollTop = 0;
      }
  }, [state.allTemplates]);


  // Handle study change
  const onChangeStudies = useCallback((studyId) => {
    // Filter templates based on selected studyId
    const specificStudyData = state.initialLoadTemplates
      ?.filter(data => data?.study_id === studyId);
    const sortTemplates = getSortTemplatesByLocalStorage(specificStudyData)
    setState(prevState => ({
      ...prevState,
      previousValueID: -1,
      allTemplates: sortTemplates,
      navValue: studyId,
      userSelectedNav: studyId,
      selectedSortOption: setLocalStorageForSorting(),
      search: "",
    }));
  }, [state.initialLoadTemplates, setLocalStorageForSorting()]);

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

    if (item.id === DELETE_TEMPLATE_POPUP) {
      // Handle delete action
      setState(prevState => ({
        ...prevState,
        enable: true,
        selectedTemplate: value.template_id,
        previousValueID: -1
      }),
    );
    } else if (item.id === EDIT_TEMPLATE_POPUP) {
      // Handle edit action
      setState(prevState => ({
        ...prevState,
        editTemplatePopup: true,
        showData: value,
        inputChanged: value.template_name,
        desChanged: value.template_desc,
        isPublicChanged: value.is_public_template
      }));
    }
  }, []);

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
          studyId: state.showData.study_id,
          isRequestApprove: state.isRequestApprove,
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


  const handleSearchChange = useCallback((searchTerm) => {
    const studyId = state.userSelectedNav ?? state.navValue;
    const studyFilteredTemplates = state.initialLoadTemplates.filter(template =>
      template.study_id === studyId
    );

    // Filter the templates based on the search term
    const filteredTemplates = studyFilteredTemplates.filter(template =>
      template.template_name.toLowerCase().includes(searchTerm.toLowerCase().trim())
    );

    const sortedFilteredTemplates = getSortTemplatesByLocalStorage(filteredTemplates);

    setState(prevState => ({
      ...prevState,
      search: searchTerm,
      allTemplates: sortedFilteredTemplates // Update allTemplates with filtered and sorted results
    }));
  }, [state.initialLoadTemplates, state.userSelectedNav, state.navValue, getSortTemplatesByLocalStorage]);


  const handleSortChange = useCallback((selectedOption) => {
    const sortBy = selectedOption?.value;
    if (!sortBy) {
      return;
    }

    let sortedTemplates = [...state.allTemplates];

    if (sortBy === ALPHABATICAL) {
      sortedTemplates.sort((a, b) => a.template_name.localeCompare(b.template_name));
    } else if (sortBy === RECENT) {
      sortedTemplates.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    }

    setState(prevState => ({
      ...prevState,
      allTemplates: sortedTemplates,
    }));
  }, [state.allTemplates]);


  const handleSlectedValue = (selectedOption) => {
    let newArr = [];
    state.selectedSortOption?.forEach(option => {
      if (option?.value === selectedOption?.value) {
        newArr.push({ ...option, selected: true });
      } else {
        newArr.push({ ...option, selected: false });
      }
    });
    localStorage.setItem(TEMPLATE_SORT_PREFERENCE, selectedOption?.value);
    setState(prevState => ({
      ...prevState,
      selectedSortOption: newArr
    }));
  };


  const handleDropDownChange = (selectedOption) => {
    if (selectedOption) {
      handleSortChange(selectedOption);
      handleSlectedValue(selectedOption);
    } else {
      let previousValues = state.selectedSortOption;
      setState(prevState => ({
        ...prevState,
        selectedSortOption: previousValues,
      }));
    }
  };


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
    setSelectedTemplate: (value) => setState(prevState => ({ ...prevState, selectedTemplate: value })),
    handleSearchChange,
    search: state.search,
    handleSortChange,
    handleDropDownChange,
    selectedSortOption: state.selectedSortOption,
    containerRef,
    setIsRequestApprove: (value) => setState(prevState => ({ ...prevState, isRequestApprove: value })),
  };
}

export default useTemplateMain;
