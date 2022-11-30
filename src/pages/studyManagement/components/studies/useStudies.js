import { useState, useEffect } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_STUDY_GROUPS } from "../../../../core/services/dataService/studyManagement/queries";
import { useTranslation } from "react-i18next";
import { CLOSE, CLICK_AWAY, SUCCESS, ERROR } from "../../../../core/constants";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudies = (props) => {
    const { selectedStudyData, study } = props;
    const [openDialog, setOpenDialog] = useState(false);
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const { t } = useTranslation();
    const [studyGroups, setStudyGroups] = useState([]);
    const [editGroup, setEditGroup] = useState({});
    const [selectedStudyGroup, setSelectedStudyGroup] = useState({});
    const [openStudyMembersDialog, setOpenStudyMembersDialog] = useState(false);
    const [getStudyGroups, { data, loading, error }] = useLazyQuery(GET_STUDY_GROUPS, { fetchPolicy: 'no-cache' });
    const cancelStudyMembersDialog = () => {
        setOpenStudyMembersDialog(false)
    };
    const handleStudy = (study) => {
        props.setSelectedStudy(study);
        setStudyGroupsData(study);
    };
    useEffect(() => {
        getStudyGroups({ variables: { study_id: selectedStudyData?.study_id } });
        setStudyGroupsData(selectedStudyData);
    }, [props.study, selectedStudyData]);

    const setStudyGroupsData = (study, selectedGroup = null) => {
        const studyGropusResp = getStudyGroups({ variables: { study_id: study.study_id } });
        studyGropusResp.then((res) => {
            let groupData = [...res.data.study_resource_group];
            setStudyGroups(groupData);
            setSelectedStudyGroup(selectedGroup ? selectedGroup : (groupData.length ? groupData[0] : {}));
        })
    }

    const handleClose = (type, saveObj = {}) => {
        if (type === CLOSE) {
            setOpenDialog(false);
            setEditGroup({});
            return;
        } else if (type === SUCCESS) {
            setStudyGroupsData(selectedStudyData, saveObj);
            setSnackMessage(t('StudyGroupDialogSnackSuccesMessage'));
            setOpenDialog(false);
            setEditGroup({});
        } else if (type === ERROR) {
            setSnackMessage(t('StudyGroupDialogSnackFailedMessage'));
        }
        setVariant(type);
        setOpenSnack(true);
    }

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };

    const editStudyGroup = (group) => {
        setEditGroup(group);
        setOpenDialog(true);
    }

    return {
        data,
        loading,
        error,
        handleStudy,
        selectedStudyData,
        openDialog,
        setOpenDialog,
        openSnack,
        variant,
        snackMessage,
        handleClose,
        handleSnackClose,
        studyGroups,
        editStudyGroup,
        editGroup,
        selectedStudyGroup,
        openStudyMembersDialog,
        setOpenStudyMembersDialog,
        cancelStudyMembersDialog
    }
};

export default useStudies;