import { useLazyQuery } from "@apollo/client";
import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { SUCCESS, CLICK_AWAY } from "../../../../core/constants";
import { GET_STUDY_GROUPS_RESOURCES } from "../../../../core/services/dataService/studyManagement/queries";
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
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const [selectedStudyGroup, setSelectedStudyGroup] = useState();
    const [computingTask, setComputingTask] = useState(false);
    const [dataModel, setDataModel] = useState(false);
    const [resourceList, setResourceList] = useState([]);
    const { t } = useTranslation();
    const { selectedStudyData, setOpenDialog, editStudyGroup, selectedGroup } = props;
    const handleStudyGroup = (studyGroup) => {
        setSelectedStudyGroup(studyGroup);
        getResourceList(studyGroup);
    };

    const getResourceList = (studyGroup) => {
        const studyGropusResourceResp = getStudyGroupsResources({
            variables: {
                "studyResourceGroupId": studyGroup.study_resource_group_id,
                "objects":
                {
                    "filter_tags": null,
                    "filter_task_name": "",
                    "filter_status": null
                }
            }
        });
        studyGropusResourceResp.then((res) => {
            let groupData = [...res.data.search_tasks];
            setResourceList(groupData);
        });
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
        if (selectedGroup && selectedGroup.name) {
            setSelectedStudyGroup(selectedGroup);
            getResourceList(selectedGroup);
        }

    }, [selectedGroup]);

    const handleCloseDataDialog = (isOpen) => {
        setDataModel(false);
    }
    const handleCloseComputingDialog = (isOpen, createEditComputingResponce = false) => {
        setComputingTask(isOpen);
        if (createEditComputingResponce) {
            setVariant(SUCCESS);
            setSnackMessage(t("CreateStudySuccesMessage"));
            setOpenSnack(true);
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
        variant, setVariant, snackMessage, setSnackMessage, handleSnackClose, dataModel, setDataModel, handleCloseDataDialog, resourceList, data, loading,
    }
};

export default useStudyGroups;