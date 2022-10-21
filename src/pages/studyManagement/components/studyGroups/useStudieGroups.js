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
    const { selectedStudy, studyGroups, setOpenDialog, editStudyGroup } = props;

    const handleStudyGroup = (studyGroup) => {
        setSelectedStudyGroup(studyGroup);
    };
    useEffect(() => {
        if (studyGroups)
            setSelectedStudyGroup(studyGroups[0]);
    }, [studyGroups]);


    return {
        selectedStudyGroup,
        setOpenDialog,
        handleStudyGroup,
        selectedStudy,
        editStudyGroup
    }
};

export default useStudieGroups;