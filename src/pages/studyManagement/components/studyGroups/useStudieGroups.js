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
    //const { selectedStudy, studyGroups, setOpenDialog, editStudyGroup } = props;
    const { selectedStudy, setOpenDialog, editStudyGroup, selectedGroup } = props;

    const handleStudyGroup = (studyGroup) => {
        setSelectedStudyGroup(studyGroup);
    };

    const getSelectedValue = (val) => {
        console.log(val);
        if (val === "Computing Task") {
            setComputingTask(true);
        }
    }
    useEffect(() => {
        if (selectedGroup && selectedGroup.name)
            setSelectedStudyGroup(selectedGroup);
    }, [selectedGroup]);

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