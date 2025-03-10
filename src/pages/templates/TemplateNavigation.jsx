import React from 'react';
import PropTypes from 'prop-types';
import {
    HvLoading,
    HvVerticalNavigation,
    HvVerticalNavigationTree,
    theme
} from "@hitachivantara/uikit-react-core"; 
import { STUDY } from '@core/constants';
import { css } from '@emotion/css';

const TamplateNavigation = (props) => {

    let newStudyArray = [];

    props?.templatesNames?.map((data) => {
        newStudyArray.push({ id: data.study_id, label: data.short_name });
    });

    const styles = {
        navigationWidth: css({
            maxWidth: "200px",
            padding: "24px, 0px, 24px, 16px",
            gap: "24px",
            height:"100%",
            "& .HvVerticalNavigationTreeViewItem-selected>.HvVerticalNavigationTreeViewItem-content":{
                borderLeft:`2px solid ${theme.colors.secondary}`
            }
        }),
        navigationLoading: css({
            margin:"auto",
            border:"none !important",
        })        
    };

    const classes = styles;

    return (
        <HvVerticalNavigation className={classes.navigationWidth}>
            {props.loadingdata ? (
                <HvLoading className={classes.navigationLoading}/>
            ) : (
                <HvVerticalNavigationTree
                    id={STUDY}
                    defaultExpanded
                    selected={props?.navValue}
                    onChange={(event, data) => props?.onChangeStudies(data.id)}
                    data={newStudyArray}
                />)}
        </HvVerticalNavigation>
    );
};

TamplateNavigation.propTypes = {
    templatesNames: PropTypes.arrayOf(PropTypes.shape({
        study_id: PropTypes.number.isRequired,
        short_name: PropTypes.string.isRequired,
    })).isRequired,
    navValue: PropTypes.number.isRequired,
    onChangeStudies: PropTypes.func.isRequired,
    loadingdata: PropTypes.bool,
};

export default TamplateNavigation;
