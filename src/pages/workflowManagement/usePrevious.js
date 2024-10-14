import { useEffect, useRef } from "react";
const findDeltaChanges=(object1,object2)=>{
    const changes = {};
    const compare =(obj1,obj2,path='')=>{
        for(const key in obj1){
            if(!obj2?.hasOwnProperty(key)){
                changes[path+key] = { type: 'removed', value:obj1[[key]]}
            }else if(typeof obj1[key] ==='object' && typeof obj2[key] === 'object'){
                compare(obj1[key],obj2[key],path+key+'.');
            }else if(obj1[key] !== obj2[key]){
                changes[path+key] = { type: 'changed', oldValue:obj1[key], newValue:obj2[key]}
            }
        }
        
        for(const key in obj2){
            if(!obj1?.hasOwnProperty(key)){
                changes[path+key] = { type: 'added', value:obj2[key]}
            }
        }
    }
    compare(object1,object2);
    return changes;
}
export const logChange = (key,prevInput,input)=>{
    const convertToString = (val) =>{
        // if(typeof val === 'object'){
        //     return JSON.stringify(val);
        // }
        return val;
    }
    if(prevInput != input){
        let deltaChanges = {};
        if(typeof input === 'object'){
            deltaChanges = findDeltaChanges(prevInput,input);
            console.log(`${key} changed:${convertToString(prevInput)} =====> ${convertToString(deltaChanges)}`);
        }else{
            console.log(`${key} changed:${convertToString(prevInput)} ------> ${convertToString(input)}`);
        }
    }
}
function usePrevious(key = '?', value) {
    const ref = useRef();
    useEffect(() => {
        if (ref.current !== value) {
            logChange(key, ref.current, value);
        }
        ref.current = value;
    }, [value])
    return ref.current;
}
export default usePrevious;
