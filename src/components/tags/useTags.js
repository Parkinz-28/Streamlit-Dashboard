import { useState } from "react";
import {INVALID} from '../../core/constants';

const useTags = () => {
  const [tagName, setTagName] = useState("");
  const [tagValue, setTagValue] = useState("");
  const [userArray, setUserArray] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showArray, setShowArray] = useState([]);
  const [validationState, setValidationState] = useState(INVALID);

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

  const handleNameInputChange = (e) => {
    setTagName(e.target.value);
  };

  const handleValueInputChange = (e) => {
    setTagValue(e.target.value);
  };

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
