import { useState, useRef } from "react";
import { INVALID } from '../../core/constants';
import { useLazyQuery } from '@apollo/client';
import { GET_TAG_NAMES, GET_TAG_VALUES } from "../../core/services/dataService/shared/queries";
import { TAG_MAX_LENGTH } from "../../core/config";

const useTags = (props) => {
  const [name, setTagName] = useState("");
  const [value, setTagValue] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [openTagName, setTagNameOpen] = useState(false);
  const [openTagValue, setTagValueOpen] = useState(false);

  const [validationState, setValidationState] = useState(INVALID);

  const inputRef = useRef(null);
  const inputRefValue = useRef(null);
  const [filterDataNames, setFilterDataNames] = useState([]);
  const [filterDataValues, setFilterDataValues] = useState([]);


  const [getTagNames] = useLazyQuery(GET_TAG_NAMES);
  const [getTagValues] = useLazyQuery(GET_TAG_VALUES);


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

  /**
 * Function to check if tag name exists
 */ 
  const isTagPresent = (tagName) =>
    props.listOfTags?.map((item) => item.tagName).includes(tagName)
      ? validationState
      : null;

  /**
 * Function to check valid tag or not
 */
  const isTagValid = () => (
    !isTagPresent(name.trim()) && (name.trim() && value.trim())
  )

  /**
 * Function to show tag values in ellipsis if exceeds given length
 */
  const tagEllipsis = (tagData) => {
    return tagData.length < TAG_MAX_LENGTH ? tagData : tagData.substr(0,TAG_MAX_LENGTH) + "..."
  }

  const tagNameChange = (e, val) => {
    if (val.length > 1) {
      const tagsData = getTagNames({
        variables: {
          "tagName": val + '%',
        }
      });
      tagsData.then((res) => {
        const filterNames = res.data.tagged.map((match) => ({
          value: match.name,
          label: match.name
        }));
        setFilterDataNames(filterNames);
        setTagNameOpen(filterNames.length > 0);
      })

    } else {
      setTagNameOpen(false);
      setFilterDataNames([]);
    }


    setTagName(val);
  };

  const tagValueChange = (e, val) => {
    if (name.length > 1 && val.length > 1) {
      const tagValuesData = getTagValues({
        variables: {
          "tagName": name,
          "tagValueSearchText": val + "%"
        }
      });
      tagValuesData.then((res) => {
        const filterValues = res.data.tagged.map((match) => ({
          value: match.value,
          label: match.value
        }));
        setFilterDataValues(filterValues);
        setTagValueOpen(filterValues.length > 0);
      })
    } else {
      setFilterDataValues([]);
      setTagValueOpen(false);
    }

    setTagValue(val);
  };

  const handleSelection = (e, val) => {
    setTagNameOpen(false);
    setTagName(val.value);
    inputRef?.current?.focus();
  };

  const handleSelectionValue = (e, val) => {
    setTagValueOpen(false);
    setTagValue(val.value);
    inputRefValue?.current?.focus();
  };


  return {
    name,
    value,
    showForm,
    resetTagNameValue,
    setShowForm,
    handleOnBlur,
    isTagPresent,
    setTagName,
    setTagValue,
    setTagNameOpen,
    setTagValueOpen,
    openTagName,
    openTagValue,
    filterDataNames,
    filterDataValues,
    handleSelection,
    tagNameChange,
    tagValueChange,
    handleSelectionValue,
    inputRef,
    inputRefValue,
    isTagValid,
    tagEllipsis
  };
};

export default useTags;
