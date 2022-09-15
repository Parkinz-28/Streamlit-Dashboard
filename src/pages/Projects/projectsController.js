import {useState} from "react";
import { increase,decrease } from "./projectsModel";
// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjects = () => {

	const [value, setValue] = useState(1);

	const onClickPlus = () => {
		setValue(increase(value,10));
	};

	const onClickMinus = () => {
		setValue(decrease(value,1));
	};
	//Logical code goes here

	return { onClickPlus, onClickMinus, value}
};

export default useProjects;