import { useLazyQuery } from "@apollo/client";
import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { SUCCESS, CLICK_AWAY, COMPUTING } from "../../../../core/constants";
import { taskStatusEnum } from "../../../../core/enums";
import { GET_STUDY_GROUPS_RESOURCES, GET_COMPUTING_TASK } from "../../../../core/services/dataService/studyManagement/queries";
import { useSelector } from 'react-redux';
import { PRIVILEGES } from "../../../../core/constants";
import { checkStudyPrivileges } from "../../../../core/utilities/privileges";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudyGroups = (props) => {
    const [getStudyGroupsResources, { data, loading, error }] = useLazyQuery(GET_STUDY_GROUPS_RESOURCES, { fetchPolicy: 'cache-and-network' });
    const [getComputingTaskData] = useLazyQuery(GET_COMPUTING_TASK, { fetchPolicy: 'cache-and-network' });
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const [selectedStudyGroup, setSelectedStudyGroup] = useState();
    const [computingTask, setComputingTask] = useState(false);
    const [dataModel, setDataModel] = useState(false);
    const [resourceList, setResourceList] = useState([]);
    const [searchValue, setSearchValue] = useState("");
    const [computingSelectedRowData, setComputingSelectedRowData] = useState({});
    const { t } = useTranslation();
    const { selectedStudyData, setOpenDialog, editStudyGroup, selectedGroup } = props;
    const [applicationRoles, setApplicationRoles] = useState("");
    const [newGroupsRoles, setNewGroupsRoles] = useState("");
    const [editGroupsRoles, setEditGroupsRoles] = useState("");
    const [newItemRoles, setNewItemRoles] = useState("");
    const roles = useSelector((appSlice) => appSlice.appPrivileges);
    const handleStudyGroup = (studyGroup) => {
        setSelectedStudyGroup(studyGroup);
        getResourceList(studyGroup);
    };
    
    const getResourceList = (studyGroup,searchValue='') => {
        const studyGropusResourceResp = getStudyGroupsResources({
            variables: {
                "studyResourceGroupId": studyGroup.study_resource_group_id,
                "objects":
                {
                    "filter_tags": null,
                    "filter_task_name": `%${searchValue}%`,
                    "filter_status": null
                }
            }
        });
        studyGropusResourceResp.then((res) => {
            let groupData = [...res.data.search_tasks];
            setResourceList(groupData);
            setSearchValue(searchValue);
        });
    }

    const searchResources = (event, val) => {
        if (val.length > 0) {
            getResourceList(selectedStudyGroup, val);
        } else {
            getResourceList(selectedStudyGroup)
        }

    };
    const clearSearch = (e, value) => {
        if(value === '' || value === null){
            getResourceList(selectedStudyGroup)
        }
    }
    const getSelectedValue = (val) => {
        if (val === t('ComputingTask')) {
            setComputingTask(true);
        }
        if (val === t('DataModel')) {
            setDataModel(true);
        }
    }

    useEffect(() => {
        if (roles?.application?.length > 0) {
            setApplicationRoles(roles?.application[0]);
        }
        if (roles?.studies?.length > 0) {
            let newStudyGroups = getNewGroupsRoles(roles?.studies);
            setNewGroupsRoles(newStudyGroups);
            let editStudyGroups = getEditGroupsRoles(roles?.studies);
            setEditGroupsRoles(editStudyGroups);
            let newItem = getNewItemRoles(roles?.studies);
            setNewItemRoles(newItem);
        }
        if (selectedGroup && selectedGroup.name) {
            setSelectedStudyGroup(selectedGroup);
            getResourceList(selectedGroup);
        }

    }, [selectedGroup, roles]);

    const getNewGroupsRoles = (studies) => {
        const selectedStudy = getStudy(studies);
        return (checkStudyPrivileges(selectedStudy, PRIVILEGES.STUDIES.NEW_STUDY_GROUP, selectedStudyData))
    };
    const getEditGroupsRoles = (studies) => {
        const selectedStudy = getStudy(studies);
        return (checkStudyPrivileges(selectedStudy, PRIVILEGES.STUDIES.EDIT_STUDY_GROUP, selectedStudyData))
    };
    const getNewItemRoles = (studies) => {
        const selectedStudy = getStudy(studies);
        return (checkStudyPrivileges(selectedStudy, PRIVILEGES.STUDIES.NEW_RESOURCE, selectedStudyData))
    };
    const getStudy = (studies) => {
        const selectedStudy = studies.filter(element => {
            return element.scope_id === selectedStudyData?.study_id;
        })
        return selectedStudy;
    };
    const handleResourceRowSelection = (selectedData) => {
        if (selectedData.status === taskStatusEnum.Draft) {
            if (selectedData.task_type === COMPUTING) {
                const computingSelectedRowData = getComputingTaskData({
                    variables: {
                        "id": selectedData?.resource_id
                    }
                });
                computingSelectedRowData.then((res) => {
                    setComputingSelectedRowData(res.data.task_by_pk);
                    setComputingTask(true);
                });
            }
        }
    };

    const handleCloseDataDialog = (isOpen) => {
        setDataModel(false);
    }
    const handleCloseComputingDialog = (isOpen, createEditComputingResponce = false) => {
        setComputingTask(isOpen);
        setComputingSelectedRowData({});
        if (createEditComputingResponce) {
            setVariant(SUCCESS);
            setSnackMessage(t("ComputingSuccesMessage"));
            setOpenSnack(true);
            getResourceList(selectedStudyGroup);
        }
    }

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };
    
    return {
        selectedStudyGroup,
        setOpenDialog,
        handleStudyGroup,
        selectedStudyData,
        editStudyGroup,
        getSelectedValue,
        setComputingTask,
        computingTask,
        handleCloseComputingDialog,
        openSnack, setOpenSnack,
        variant, setVariant, snackMessage, setSnackMessage, handleSnackClose, dataModel, setDataModel, handleCloseDataDialog, resourceList, handleResourceRowSelection, computingSelectedRowData, setComputingSelectedRowData
        , data, loading,
        applicationRoles,
        newGroupsRoles,
        editGroupsRoles,
        newItemRoles,
        searchResources,
        searchValue,
        clearSearch
    }
};

export default useStudyGroups;