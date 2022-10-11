import React from "react";
import {
  HvTag,
  HvButton,
  HvInput,
  HvGrid,
} from "@hitachivantara/uikit-react-core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { makeStyles } from "@mui/styles";
import { Add } from "@hitachivantara/uikit-react-icons";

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
      backgroundColor: theme.standardColorPalette.accent.acce2,
      border: `1px solid ${theme.standardColorPalette.atmosphere.atmo1}`,
    },
    "& .HvBaseInput-inputBorderContainer": {
      height: "auto",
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
    backgroundColor: theme.standardColorPalette.atmosphere.atmo1,
    color: theme.standardColorPalette.accent.acce1,
    marginLeft: "10px",
    "&:hover": {
      backgroundColor: theme.standardColorPalette.atmosphere.atmo1,
    },
  },
}));

const TagsView = () => {
  const classes = useStyles();

  const [tagName, setTagName] = useState("");
  const [tagValue, setTagValue] = useState("");
  const [userArray, setUserArray] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showArray, setShowArray] = useState([]);
  const [validationState, setValidationState] = useState("invalid");
  const { t } = useTranslation();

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

  const addTagForm = () => {
    return (
      <>
        <HvGrid container>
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
              onInput={(e) => setTagName(e.target.value)}
              placeholder={t("EnterName")}
              status={
                userArray.includes(tagName?.toLowerCase())
                  ? validationState
                  : null
              }
              className={classes.errorDisplay}
              onBlur={() => {
                if (userArray.includes(tagName?.toLowerCase())) {
                  setValidationState("invalid");
                }
              }}
            />
          </HvGrid>

          <HvGrid item className={classes.inputFieldSpacing}>
            <HvInput
              inputProps={{ maxLength: 30 }}
              disableClear
              value={tagValue}
              onInput={(e) => setTagValue(e.target.value)}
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

  const showResult = () => {
    return (
      <>
        <HvGrid container>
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

  return (
    <>
      {showForm ? (
        addTagForm()
      ) : showArray.length ? (
        showResult()
      ) : (
        <HvGrid container className={classes.mouseHover} onClick={handleClick}>
          <HvGrid item>
            <Add className={classes.addIcon} iconSize="XS" />
          </HvGrid>
          <HvGrid item>{t("AddButton")}</HvGrid>
        </HvGrid>
      )}
    </>
  );
};

export default TagsView;
