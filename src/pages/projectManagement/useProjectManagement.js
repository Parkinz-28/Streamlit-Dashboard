
import { useState } from "react";
import { projectListDisplayType } from "../../core/enums";

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectManagement = () => {

	const [projectDisplayType,setProjectDisplayType] = useState(projectListDisplayType.Grid);
	const [listOfProjects,setListOfProjects] = useState([]);
	const [open, setOpen] = useState(false)
	const [name, setName] = useState('')
	const [shortName, setShortName] = useState('')
	const [stationName, setStationName] = useState('')

	const onProjectDisplayTypeChange = (displayType) => {
		setProjectDisplayType(displayType);
	};

	return {
    projectDisplayType,
    listOfProjects,
    setListOfProjects,
	open,
	setOpen,
	name,
	setName,
	shortName,
	setShortName,
	stationName,
	setStationName,
    onProjectDisplayTypeChange,
  };
};


export default useProjectManagement;