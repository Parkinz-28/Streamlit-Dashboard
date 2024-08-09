import React from "react";
import {
  HvTag,
  HvButton,
  HvGrid,
  HvSuggestions,
  HvFormElement,
  HvBaseInput,
  HvTypography,
  HvTooltip,
  HvContainer,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { Add } from "@hitachivantara/uikit-react-icons";

import useTags from "./useTags";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";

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
      backgroundColor: theme.hv.palette.atmosphere.atmo6,
      border: `1px solid ${theme.hv.palette.atmosphere.atmo7}`,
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
    backgroundColor: theme.hv.palette.atmosphere.atmo7,
    color: theme.hv.palette.accent.acce1,
    marginLeft: "10px",
    "&:hover": {
      backgroundColor: theme.hv.palette.atmosphere.atmo7,
    },
    "& .HvButton-focusVisible": {
      backgroundColor: theme.hv.palette.atmosphere.atmo7,
    },
  },
  tagAlignment: {
    display: "flex",
    paddingLeft: 0,
  },
  suggestInput: {
    "& .HvSuggestions-popper": {
      inset: "initial !important",
    },
  },
}));

const TagsView = (props) => {
  const classes = useStyles();
  const appStyles = defaultAppStyles();
  const {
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
    filterDataNames,
    filterDataValues,
    openTagName,
    openTagValue,
    handleSelection,
    tagNameChange,
    tagValueChange,
    handleSelectionValue,
    inputRef,
    inputRefValue,
    isTagValid,
    tagEllipsis,
  } = useTags(props);

  const { t } = useTranslation();

  //**
  // This function is to display form with input fields and button to add tag
  //**
  const addTagForm = () => {
    return (
      <>
        <HvGrid spacing={0} container>
          {props.listOfTags?.map((tag, index) => {
            return (
              <HvTooltip
                title={
                  <HvTypography>{tag.name + ": " + tag.value}</HvTypography>
                }
              >
                <HvGrid item>
                  <HvTag
                    id={"formTag" + [index]}
                    label={
                      tagEllipsis(tag.name) + ": " + tagEllipsis(tag.value)
                    }
                    onDelete={() => props.onDeleteTagCallback(tag.name)}
                    className={classes.chip}
                  />
                </HvGrid>
              </HvTooltip>
            );
          })}
          <HvContainer className={classes.tagAlignment}>
            <HvGrid item className={classes.inputFieldSpacing}>
              <HvFormElement>
                <HvBaseInput
                  id="tagNameId"
                  inputProps={{ maxLength: 30 }}
                  disableClear
                  value={name.toString()}
                  onChange={tagNameChange}
                  placeholder={t("EnterName")}
                  status={isTagPresent(name)}
                  className={classes.errorDisplay}
                  onBlur={handleOnBlur}
                  inputRef={inputRef}
                />
                <HvSuggestions
                  className={classes.suggestInput}
                  expanded={openTagName}
                  anchorEl={inputRef?.current?.parentElement}
                  onClose={() => setTagNameOpen(false)}
                  onSuggestionSelected={handleSelection}
                  suggestionValues={filterDataNames}
                />
              </HvFormElement>
            </HvGrid>

            <HvGrid item className={classes.inputFieldSpacing}>
              <HvFormElement>
                <HvBaseInput
                  id="tagValueId"
                  inputProps={{ maxLength: 30 }}
                  disableClear
                  value={value.toString()}
                  onChange={tagValueChange}
                  status={isTagPresent(value)}
                  placeholder={t("EnterValue")}
                  className={classes.errorDisplay}
                  onBlur={handleOnBlur}
                  inputRef={inputRefValue}
                />
                <HvSuggestions
                  className={classes.suggestInput}
                  expanded={openTagValue}
                  anchorEl={inputRefValue?.current?.parentElement}
                  onClose={() => setTagValueOpen(false)}
                  onSuggestionSelected={handleSelectionValue}
                  suggestionValues={filterDataValues}
                />
              </HvFormElement>
            </HvGrid>
            {isTagValid() ? (
              <HvGrid item>
                <div className={appStyles.secondaryLayoutBtn}>
                  <HvButton
                    id="addTagId"
                    category="secondary"
                    className={classes.addButton}
                    size="XS"
                    onClick={() => {
                      props.onAddTagCallback({ name, value });
                      resetTagNameValue();
                    }}
                  >
                    {t("AddTagButton")}
                  </HvButton>
                </div>
              </HvGrid>
            ) : (
              <HvGrid item>
                <HvButton
                  id="disabledBtn"
                  className={classes.addButton}
                  size="XS"
                  disabled
                >
                  {t("AddTagButton")}
                </HvButton>
              </HvGrid>
            )}
          </HvContainer>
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
          {props.listOfTags?.map((tag, index) => {
            return (
              <HvTooltip
                title={
                  <HvTypography>{tag.name + ": " + tag.value}</HvTypography>
                }
              >
                <HvGrid item>
                  <HvTag
                    id={"displayTag" + [index]}
                    label={
                      tagEllipsis(tag.name) + ": " + tagEllipsis(tag.value)
                    }
                    onDelete={() => props.onDeleteTagCallback(tag.name)}
                    className={classes.chip}
                  />
                </HvGrid>
              </HvTooltip>
            );
          })}
          {props.listOfTags?.length ? (
            <HvGrid item>
              <Add
                id="plusBtn"
                className={classes.mouseHover}
                iconSize="S"
                onClick={setShowForm}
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
      ) : props.listOfTags?.length ? (
        showResult()
      ) : (
        <>
          {props.listOfTags &&
            props.listOfTags?.map((tag) => (
              <HvTag
                label={tagEllipsis(tag.name) + ": " + tagEllipsis(tag.value)}
                className={classes.chip}
              />
            ))}

          <HvButton
            id="tagButton"
            className={classes.mouseHover}
            onClick={setShowForm}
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

export default React.memo(TagsView);
