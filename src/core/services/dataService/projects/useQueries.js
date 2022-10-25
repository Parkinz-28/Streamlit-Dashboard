import { useState } from 'react';

// Every function must have comments
/**
 * <Function description>
 * @param   {<type>} param1 <description>
 * @param   {<type>} param2 <description>
 * @param   {<type>} param3 <description>
 * @return  {<type>}        <description>
 */

const useQueries = () => {

	/**
	 * Get all study data from database
	 */

    const [count, setCount] = useState(4)
	return  {count} 
};


export default useQueries;