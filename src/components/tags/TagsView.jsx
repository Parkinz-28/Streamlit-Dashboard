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
  theme,
} from "@hitachivantara/uikit-react-core";
import { useTranslation } from "react-i18next";
import { Add } from "@hitachivantara/uikit-react-icons";

import useTags from "./useTags";
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import { css } from "@emotion/css";

const styles = {
  chip: css({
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
  }),
  errorDisplay: css({
    "& .HvWarningText-defaultIcon": {
      minWidth: "0px",
    },
    "& .HvBaseInput-inputRoot": {
      backgroundColor: theme.colors.atmo1,
      border: `1px solid ${theme.colors.atmo2}`,
    },
    "& .HvBaseInput-inputRootFocused": {
      boxShadow: "none",
    },
  }),
  mouseHover: css({
    cursor: "pointer",
  }),
  addIcon: css({
    height: "auto",
  }),
  inputFieldSpacing: css({
    margin: "0 0 10px",
  }),
  addButton: css({
    backgroundColor: theme.colors.atmo2,
    color: theme.colors.secondary,
    marginLeft: "10px",
    "&:hover": {
      backgroundColor: theme.colors.atmo2,
    },
    "& .HvButton-focusVisible": {
      backgroundColor: theme.colors.atmo2,
    },
  }),
  tagAlignment: css({
    display: "flex",
    paddingLeft: 0,
  }),
  suggestInput: css({
    "& .HvSuggestions-popper": {
      inset: "initial !important",
    },
  }),
};

const TagsView = (props) => {
  const classes = styles;
  const appStyles = defaultAppStyles;
  const {
    name,
    value,
    showForm,
    resetTagNameValue,
    setShowForm,
    handleOnBlur,
    isTagPresent,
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
                  placeholder={t("Placeholders.EnterName")}
                  status={isTagPresent(name)}
                  className={classes.errorDisplay}
                  onBlur={handleOnBlur}
                  inputRef={inputRef}
                />
                <HvSuggestions
                  className={classes.suggestInput}
                  open={openTagName}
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
                  placeholder={t("Placeholders.EnterValue")}
                  className={classes.errorDisplay}
                  onBlur={handleOnBlur}
                  inputRef={inputRefValue}
                />
                <HvSuggestions
                  className={classes.suggestInput}
                  open={openTagValue}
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
                    variant="secondarySubtle"
                    className={classes.addButton}
                    size="XS"
                    onClick={() => {
                      props.onAddTagCallback({ name, value });
                      resetTagNameValue();
                    }}
                  >
                    {t("Buttons.AddTagButton")}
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
                  {t("Buttons.AddTagButton")}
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
                size="S"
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
            variant="secondaryGhost"
            startIcon={<Add />}
          >
            {t("Buttons.AddButton")}
          </HvButton>
        </>
      )}
    </>
  );
};

export default React.memo(TagsView);
