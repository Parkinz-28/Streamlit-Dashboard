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
    const [openDialog, setOpenDialog] = useState(false);
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const { t } = useTranslation();
    const [selectedStudy, setSelectedStudy] = useState();
    const [studyGroups, setStudyGroups] = useState([]);
    const [editGroup, setEditGroup] = useState({});
    const [selectedStudyGroup, setSelectedStudyGroup] = useState({});
    const [getStudyGroups, { data, loading, error }] = useLazyQuery(GET_STUDY_GROUPS, { fetchPolicy: 'no-cache' });
    const handleStudy = (study) => {
        setSelectedStudy(study);
        setStudyGroupsData(study);
    };
    useEffect(() => {
        setSelectedStudy(props.study[0]);
        getStudyGroups({ variables: { study_id: props.study[0]?.study_id } });
        setStudyGroupsData(props.study[0]);
    }, [props.study]);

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
            setStudyGroupsData(selectedStudy, saveObj);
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
        selectedStudy,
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
        selectedStudyGroup
    }
};

export default useStudies;