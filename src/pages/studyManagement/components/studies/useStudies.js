import { useState, useEffect } from "react";
import { useLazyQuery, useQuery } from "@apollo/client";
import { GET_STUDY_GROUPS } from "../../../../core/services/dataService/studyManagement/queries";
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
	const [getStudyGroups,{data, loading, error}] = useLazyQuery(GET_STUDY_GROUPS);
    const handleStudy = (study) => {
        setSelectedStudy(study);
        getStudyGroups({variables: {study_id: study.study_id}});
    };
    useEffect(() => {
        setSelectedStudy(props.study[0]);
    }, [props.study]);
    console.log(data);
	return {
        data,
        loading,
        error,
        handleStudy,
        selectedStudy
    }
};

export default useStudies;