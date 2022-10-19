import { useState, useEffect } from "react";
import { useLazyQuery } from "@apollo/client";
import { GET_STUDY_GROUPS } from "../../../../core/services/dataService/studyManagement/queries";
import { useTranslation } from "react-i18next";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudies = (props) => {
    const [selectedStudy, setSelectedStudy] = useState();
    const [getStudyGroups, { data, loading, error }] = useLazyQuery(GET_STUDY_GROUPS);
    const handleStudy = (study) => {
        setSelectedStudy(study);
        getStudyGroups({ variables: { study_id: study.study_id } });
    };
    useEffect(() => {
        setSelectedStudy(props.study[0]);
    }, [props.study]);

    const [openDialog, setOpenDialog] = useState(false);
    const [openSnack, setOpenSnack] = useState(false);
    const [variant, setVariant] = useState('default');
    const [snackMessage, setSnackMessage] = useState('');
    const { t } = useTranslation();

    const handleClose = (type) => {
        if (type == 'close') {
            setOpenDialog(false);
            return;
        }
        setVariant(type);
        if (type == 'success')
            setSnackMessage(t('studyGroupDialogSnackSuccesMessage'));
        if (type == 'error')
            setSnackMessage(t('studyGroupDialogSnackErrorMessage'));
        setOpenSnack(true);
        if (type == 'success') {
            setOpenDialog(false);
        }
    }

    const handleSnackClose = (event, reason) => {
        if (reason === "clickaway") return;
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