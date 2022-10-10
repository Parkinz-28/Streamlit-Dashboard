
// All business logic will be implemented as pure, testable, atomic JS functions


export const increase = (prevValue, max) =>{
    return prevValue < max ? prevValue + 1 : prevValue;
}

export const decrease = (prevValue, min) =>{
    return prevValue > min ? prevValue - 1 : prevValue;
}