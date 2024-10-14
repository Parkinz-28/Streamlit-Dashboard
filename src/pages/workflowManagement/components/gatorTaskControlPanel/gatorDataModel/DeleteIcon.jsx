import React from "react";

const DeleteIcon = (props)=>{
    return(<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd" d="M18 10V8H14V10H10V11H22V10H18ZM15 9V10H17V9H15Z" fill={props.color}/>
    <path d="M15 21H14V15H15V21Z" fill={props.color}/>
    <path d="M17 21H18V15H17V21Z" fill={props.color}/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M11 12V24H21V12H11ZM20 12.9231H12V23.0769H20V12.9231Z" fill={props.color}/>
    </svg>)
}

export default React.memo(DeleteIcon);