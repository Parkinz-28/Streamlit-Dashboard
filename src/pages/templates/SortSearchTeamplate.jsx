import React from 'react';
import {
    HvInput,
    HvContainer,
    HvDropdown,
    theme
} from "@hitachivantara/uikit-react-core";
import { t } from 'i18next';
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import PropTypes from 'prop-types';
import RequestBanner from '@components/requestBanner/RequestBanner';
import { DEFAULT } from '@core/constants';
import { css } from '@emotion/css';

const SortSearchTemplate = ({ handleSearchChange, handleDropDownChange, selectedSortOption, search }) => {

    const styles = {
        mainCointainer: css({
            padding: "10px !important",
            display: "flex",
            justifyContent: "space-between"
        }),
        buttonMargin: css({
            margin: "0px 10px 0px 0px",
            width: "auto",
            height: "32px"
        }),
        settingInfoStyle:css({
            padding: "0px 8px",
            display: "flex",
            height: "32px",
            maxWidth: "412px",
            marginRight: "16px",
            backgroundColor: theme.colors.neutral_20,
          }),
          infoMsgStyle: css({
            padding: "6px 0px",
            lineHeight: "21px"
          }),
          infoSortDropDownStyle: css({
            display: "flex",
            gap:"16px"
          })
    };

    const classes = styles;
    const appStyles = defaultAppStyles;

    return (
        <HvContainer className={classes.mainCointainer}>
            <HvInput
                placeholder={t("Placeholders.SearchTemplates")}
                type="search"
                onChange={(e,value) => handleSearchChange(value)}
                value={search}
                id="templateSearchBar"
                inputProps={{autoComplete:"off"}}
            />
            <div className={classes.infoSortDropDownStyle}>
            <RequestBanner
                status = {t("SortSearchTemplate.TemplateMangementInfoMsg")}
                variant={DEFAULT}
            />
            <HvDropdown
                id= "templateSortDropDown"
                className={`${appStyles.inputDefaultStyle} ${classes.buttonMargin}`}
                values={selectedSortOption?.map(item =>
                ({
                    label: item?.label,
                    value: item?.value,
                    selected: item?.selected
                })
                )}
                onChange={(selectedOption) => handleDropDownChange(selectedOption)}
                variableWidth
            />
            </div>
        </HvContainer>
    );
}

SortSearchTemplate.propTypes = {
    handleSearchChange: PropTypes.func.isRequired,
    handleDropDownChange: PropTypes.func.isRequired,
    search:PropTypes.string.isRequired,
    selectedSortOption: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string.isRequired,
        value: PropTypes.string.isRequired,
        selected: PropTypes.bool,
    })).isRequired,
};

export default SortSearchTemplate;
