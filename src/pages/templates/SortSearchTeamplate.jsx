import React from 'react';
import {
    HvInput,
    HvContainer,
    HvDropdown
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { t } from 'i18next';
import { defaultAppStyles } from "@core/themes/defaultAppStyles";
import PropTypes from 'prop-types';

const SortSearchTemplate = ({ handleSearchChange, handleDropDownChange, selectedSortOption, search }) => {

    const useStyles = makeStyles((theme) => ({
        mainCointainer: {
            padding: "10px",
            display: "flex",
            justifyContent: "space-between"
        },
        main: {
            width: "16%"
        },
        buttonMargin: {
            margin: "0px 10px 0px 0px",
            width: "16%",
            height: "32px"
        },
    }));

    const classes = useStyles()
    const appStyles = defaultAppStyles();

    return (
        <HvContainer className={classes.mainCointainer}>
            <HvInput
                className={classes.main}
                placeholder={t("SearchTemplates")}
                type="search"
                onChange={(e) => handleSearchChange(e.target.value)}
                disableClear
                value={search}
                id="templateSearchBar"
                inputProps={{autoComplete:"off"}}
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
            />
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
