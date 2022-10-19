import { useState } from "react";
import { INVALID } from '../../core/constants';

const useTags = (props) => {
  const [name, setTagName] = useState("");
  const [value, setTagValue] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [validationState, setValidationState] = useState(INVALID);

  //**
  // This function is to reset the tag values
  //** 
  const resetTagNameValue = () => {
    setTagName("");
    setTagValue("");
    setShowForm(false);
  };

  //**
  // This function is to check whether tagName exists in array and display error
  //**
  const handleOnBlur = () => {
    if (isTagPresent()) {
      setValidationState(INVALID);
    }
  };

  const isTagPresent = (tagName) =>
    props.listOfTags.map((item) => item.name).includes(tagName)
      ? validationState
      : null;

  return {
    name,
    value,
    showForm,
    resetTagNameValue,
    setShowForm,
    handleOnBlur,
    isTagPresent,
    setTagName,
    setTagValue
  };
};

export default useTags;
