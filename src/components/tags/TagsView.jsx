import React from "react";
import {
  HvTag,
  HvButton,
  HvInput,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { Add } from "@hitachivantara/uikit-react-icons";
import useTags from "./useTags";

const useStyles = makeStyles((theme) => ({
  chip: {
    height: "20px",
    margin: "6px",
    "& .MuiChip-deleteIcon": {
      display: "none",
    },
    "&:hover": {
      "& .MuiChip-deleteIcon": {
        display: "block",
        margin: "0 12px 0 0",
      },
    },
  },
  errorDisplay: {
    "& .HvWarningText-defaultIcon": {
      minWidth: "0px",
    },
    "& .HvBaseInput-inputRoot": {
      backgroundColor: theme.standardColorPalette.white,
      border: `1px solid ${theme.standardColorPalette.grey}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  },
  mouseHover: {
    cursor: "pointer",
  },
  addIcon: {
    height: "auto",
  },
  inputFieldSpacing: {
    margin: "0 0 10px",
  },
  addButton: {
    backgroundColor: theme.standardColorPalette.grey,
    color: theme.hv.palette.accent.acce1,
    marginLeft: "10px",
    "&:hover": {
      backgroundColor: theme.standardColorPalette.grey,
    },
  },
}));

const TagsView = (props) => {
  const classes = useStyles();
  
  const {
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
    handleOnBlur
  } = useTags()

  const { t } = useTranslation();

  //**
  // This function is to display form with input fields and button to add tag
  //** 
  const addTagForm = () => {
    return (
      <>
        <HvGrid spacing={0} container>
          {props.data &&
            props.data.map((item) => (
              <HvTag
                label={item.tagName + ": " + item.tagValue}
                className={classes.chip}
              />
            ))}
          {showArray?.map((data) => {
            return (
              <HvGrid item>
                <HvTag
                  label={data}
                  onDelete={(e) => onDeleteTagCallback(e, data)}
                  className={classes.chip}
                />
              </HvGrid>
            );
          })}

          <HvGrid item className={classes.inputFieldSpacing}>
            <HvInput
              inputProps={{ maxLength: 30 }}
              disableClear
              value={tagName}
              onChange={handleNameInputChange}
              placeholder={t("EnterName")}
              status={
                userArray.includes(tagName?.toLowerCase())
                  ? validationState
                  : null
              }
              className={classes.errorDisplay}
              onBlur={handleOnBlur}
            />
          </HvGrid>

          <HvGrid item className={classes.inputFieldSpacing}>
            <HvInput
              inputProps={{ maxLength: 30 }}
              disableClear
              value={tagValue}
              onChange={handleValueInputChange}
              placeholder={t("EnterValue")}
              className={classes.errorDisplay}
            />
          </HvGrid>
          {!userArray.includes(tagName?.toLowerCase()) ? (
            <HvGrid item>
              <HvButton
                className={classes.addButton}
                size="XS"
                onClick={onAddTagCallback}
              >
                {t("AddTagButton")}
              </HvButton>
            </HvGrid>
          ) : (
            <HvGrid item>
              <HvButton className={classes.addButton} size="XS" disabled>
                {t("AddTagButton")}
              </HvButton>
            </HvGrid>
          )}
        </HvGrid>
      </>
    );
  };

  //**
  // This function is to display tag and plus button
  //** 
  const showResult = () => {
    return (
      <>
        <HvGrid spacing={0} container>
          {props.data &&
            props.data.map((item) => (
              <HvTag
                label={item.tagName + ": " + item.tagValue}
                className={classes.chip}
              />
            ))}
          {showArray?.map((data) => {
            return (
              <HvGrid item>
                <HvTag
                  label={data}
                  onDelete={(e) => onDeleteTagCallback(e, data)}
                  className={classes.chip}
                />
              </HvGrid>
            );
          })}
          {showArray.length ? (
            <HvGrid item>
              <Add
                className={classes.mouseHover}
                iconSize="S"
                onClick={renderInputElements}
              />
            </HvGrid>
          ) : null}
        </HvGrid>
      </>
    );
  };

  return (
    <>
      {showForm ? (
        addTagForm()
      ) : showArray.length ? (
        showResult()
      ) : (
        <>
          {props.data &&
            props.data.map((item) => (
              <HvTag
                label={item.tagName + ": " + item.tagValue}
                className={classes.chip}
              />
            ))}

          <HvButton
            className={classes.mouseHover}
            onClick={handleClick}
            category="ghost"
            startIcon={<Add />}
          >
            {t("AddButton")}
          </HvButton>
        </>
      )}
    </>
  );
};

export default TagsView;
