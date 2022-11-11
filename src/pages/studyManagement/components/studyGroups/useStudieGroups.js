import { useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { SUCCESS, CLICK_AWAY } from "../../../../core/constants";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudieGroups = (props) => {
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const [selectedStudyGroup, setSelectedStudyGroup] = useState();
    const [computingTask, setComputingTask] = useState(false);
    const [dataModel, setDataModel] = useState(false);
    const { t } = useTranslation();
    const { selectedStudyData, setOpenDialog, editStudyGroup, selectedGroup } = props;
    const handleStudyGroup = (studyGroup) => {
        setSelectedStudyGroup(studyGroup);
    };

    const getSelectedValue = (val) => {
        if (val === t('ComputingTask')) {
            setComputingTask(true);
        }
        if (val === t('DataModel')) {
            setDataModel(true);
        }
    }
    useEffect(() => {
        if (selectedGroup && selectedGroup.name)
            setSelectedStudyGroup(selectedGroup);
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
        variant, setVariant, snackMessage, setSnackMessage, handleSnackClose,dataModel, setDataModel, handleCloseDataDialog
    }
};

export default useStudieGroups;