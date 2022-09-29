import {useState} from "react";
import { increase,decrease } from "./workflowManagementModel";
import { useSelector, useDispatch } from 'react-redux';
import { increment,decrement } from "./workflowManagementSlice";

//A layer to fetch data from different APIs, maintain state, providing UI handlers and prepare data to be rendered on frontend.


// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useWorkflowManagement = () => {
	
	const count = useSelector((state) => state.workflowManagement.value)
	const dispatch = useDispatch();
	
	const onClickPlus = () => {
		dispatch(increment(increase(count,10)));
	};

	const onClickMinus = () => {
		dispatch(decrement(decrease(count,1)));
	};
	//Logical code goes here

	return { onClickPlus, onClickMinus, count}
};


export default useWorkflowManagement;