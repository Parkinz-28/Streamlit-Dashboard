import { useState } from "react";
import {INVALID} from '../../core/constants';

const useTags = (props) => {
  const [tagName, setTagName] = useState("");
  const [tagValue, setTagValue] = useState("");
  const [userArray, setUserArray] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showArray, setShowArray] = useState([]); // all the tag values are stored in showArray
  const [validationState, setValidationState] = useState(INVALID);

  //**
  // @param {*} e
  // @param {*} data
  // This function is to delete the tag on mouse hover
  //** 
  const onDeleteTagCallback = (e, data) => {
    let tagNameEntries = data;
    const tagNameArray = tagNameEntries.split(":");
    e.preventDefault();
    setShowArray(showArray.filter((items) => items !== data));
    setUserArray(
      userArray.filter((items) => items !== tagNameArray[0].toLowerCase())
    );
  };

  const renderInputElements = () => {
    setShowForm(true);
  };

  //**
  // This function is to Add the tag on click of add button
  //** 
  const onAddTagCallback = () => {
    if (!userArray.includes(tagName)) {
      showArray.push(tagName + ": " + tagValue);
      setUserArray([...userArray, tagName?.toLowerCase()]);
    }

    setTagName("");
    setTagValue("");
    setShowForm(false);
  };

  const handleClick = () => {
    setShowForm(true);
  };

  //**
  // @param {*} e
  // This function is to set the value of the tagName state
  //** 
  const handleNameInputChange = (e) => {
    setTagName(e.target.value);
  };

  //**
  // @param {*} e
  // This function is to set the value of the tagValue state
  //**
  const handleValueInputChange = (e) => {
    setTagValue(e.target.value);
  };

  //**
  // This function is to check whether tagName exists in array and display error
  //**
  const handleOnBlur = () => {
    if (userArray.includes(tagName?.toLowerCase())) {
      setValidationState(INVALID);
    }
  };

  return {
    tagName,
    tagValue,
    userArray,
    showForm,
    showArray,
    validationState,
    onDeleteTagCallback,
    renderInputElements,
    onAddTagCallback,
    handleClick,
    handleNameInputChange,
    handleValueInputChange,
    handleOnBlur,
  };
};

export default useTags;
