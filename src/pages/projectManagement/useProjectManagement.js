import {useState} from "react";
import { increase,decrease } from "./projectManagementModel";



//A layer to fetch data from different APIs, maintain state, providing UI handlers and prepare data to be rendered on frontend.


// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useProjectManagement = () => {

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


export default useProjectManagement;