import { useState, useEffect } from "react";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useStudieGroups = (props) => {
    const [selectedStudyGroup, setSelectedStudyGroup] = useState();
    const [computingTask, setComputingTask] = useState(false);
    const { selectedStudy, studyGroups, setOpenDialog, editStudyGroup } = props;

    const handleStudyGroup = (studyGroup) => {
        setSelectedStudyGroup(studyGroup);
    };
    useEffect(() => {
        if (studyGroups)
            setSelectedStudyGroup(studyGroups[0]);
    }, [studyGroups]);

    const getSelectedValue = (val) => {
        console.log(val);
        if (val === "Computing Task") {
            setComputingTask(true);
        }
    }
    return {
        selectedStudyGroup,
        setOpenDialog,
        handleStudyGroup,
        selectedStudy,
        editStudyGroup,
        getSelectedValue,
        setComputingTask,
        computingTask
    }
};

export default useStudieGroups;