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
    const [getStudyGroups, { data, loading, error }] = useLazyQuery(GET_STUDY_GROUPS);
    const handleStudy = (study) => {
        setSelectedStudy(study);
        getStudyGroups({ variables: { study_id: study.study_id } });
    };
    useEffect(() => {
        setSelectedStudy(props.study[0]);
        getStudyGroups({variables: {study_id: props.study[0]?.study_id}});
    }, [props.study]);


    const handleClose = (type) => {
        if (type == CLOSE) {
            setOpenDialog(false);
            return;
        } else if (type == SUCCESS) {
            setSnackMessage(t('StudyGroupDialogSnackSuccesMessage'));
            setOpenDialog(false);
        } else if (type == ERROR) {
            setSnackMessage(t('CreateStudyFailedMessage'));
        }
        setVariant(type);
        setOpenSnack(true);
    }

    const handleSnackClose = (event, reason) => {
        if (reason === CLICK_AWAY) return;
        setOpenSnack(false);
    };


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
        handleSnackClose
    }
};

export default useStudies;