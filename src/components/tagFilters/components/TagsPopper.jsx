import { useTranslation } from 'react-i18next'
import { useState } from 'react';
import { makeStyles } from '@mui/styles'
import useTagFilter from "../useTagFilter";
import { PROJECT, ROLE_ACCESS_STUDY } from '../../../core/constants';

import {
    HvCheckBoxGroup,
    HvCheckBox,
    HvButton,
    HvStack
  } from "@hitachivantara/uikit-react-core";
  const useStyles = makeStyles((theme) => ({
    buttonsGroup: {
      display: "flex",
      gap: "10px",
      marginTop: "20px"
    },
    tagList: {
      maxHeight: "200px",
      overflowY: "auto",
    },
  }));

const TagsPopper = ({setShowContextMenu, checkTags, applyFilterData, setApplyFilterData, selectedTagName, pageName, tagIndex, setAnchorEl }) => {
    const { t } = useTranslation();
    const { projectsTagData, studiesTagData } = useTagFilter();
    var localTags = (applyFilterData?.[`${pageName}Tags`]?.[selectedTagName]?.length > 0) ? applyFilterData?.[`${pageName}Tags`]?.[selectedTagName] : []
    const [tagsCheckboxValues, setTagsCheckboxValues] = useState(checkTags?.length > 0 ? checkTags : localTags?.length > 0 ? localTags : []);
    const tagsCheckboxToggle = (event, value) => {
      setTagsCheckboxValues(value)
    }
    const tagsClearFilter = () => {
      setTagsCheckboxValues([]);
      setAnchorEl(null)
      setShowContextMenu(false)
      setApplyFilterData({
        ...applyFilterData, [`${pageName}Tags`]: {
          ...applyFilterData?.[`${pageName}Tags`],
          [selectedTagName]: []
        }
      })
    }
    const tagsApplyFilter = () => {
      setShowContextMenu(false)
      setApplyFilterData({
        ...applyFilterData, [`${pageName}Tags`]: {
          ...applyFilterData?.[`${pageName}Tags`],
          [selectedTagName]: tagsCheckboxValues
        }
      })
      setAnchorEl(null)
    }
    const pageStyles = useStyles();
    return (
      <>
        <HvStack className={pageStyles.tagList} >
          <HvCheckBoxGroup value={tagsCheckboxValues} onChange={tagsCheckboxToggle} >
            {pageName === PROJECT ? projectsTagData?.view_project_tags[tagIndex]?.values?.map((data, index) => <HvCheckBox kay={index} label={data} value={data} />) :
              (pageName === ROLE_ACCESS_STUDY) ? studiesTagData?.search_study_resources_tag[tagIndex]?.values?.map((data, index) => <HvCheckBox kay={index} label={data} value={data} />) : <></>}
          </HvCheckBoxGroup>
        </HvStack>
        <HvStack className={pageStyles.buttonsGroup} >
          <HvButton onClick={tagsClearFilter} category="secondary">{t('Clear')}</HvButton>
          <HvButton onClick={tagsApplyFilter} category="primary">{t('ApplyFilter')}</HvButton>
        </HvStack>
      </>
    )
  }
  export { TagsPopper }
  