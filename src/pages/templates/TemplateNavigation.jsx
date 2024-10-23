import React from 'react';
import PropTypes from 'prop-types';
import {
    HvVerticalNavigation,
    HvVerticalNavigationTree
} from "@hitachivantara/uikit-react-core";
import { makeStyles } from "@mui/styles";
import { STUDY } from '@core/constants';

const TamplateNavigation = (props) => {

    let newStudyArray = [];

    props?.templatesNames?.map((data) => {
        newStudyArray.push({ id: data.study_id, label: data.short_name });
    });

    const useStyles = makeStyles((theme) => ({
        navigationWidth: {
            maxWidth: "200px",
            padding: "24px, 0px, 24px, 16px",
            gap: "24px",
            minHeight: "100vh",
            "& .HvVerticalNavigationTreeViewItem-selected>.HvVerticalNavigationTreeViewItem-content":{
                borderLeft:`2px solid ${theme.hv.palette.accent.acce1}`
            }
        }
    }));

    const classes = useStyles();

    return (
        <HvVerticalNavigation className={classes.navigationWidth}>
            <HvVerticalNavigationTree
                id={STUDY}
                defaultExpanded
                selected={props?.navValue}
                onChange={(event, data) => props?.onChangeStudies(data.id)}
                data={newStudyArray}
            />
        </HvVerticalNavigation>
    );
};

TamplateNavigation.propTypes = {
    templatesNames: PropTypes.arrayOf(PropTypes.shape({
        study_id: PropTypes.number.isRequired,
        short_name: PropTypes.string.isRequired,
    })).isRequired,
    navValue: PropTypes.number.isRequired,
    onChangeStudies: PropTypes.func.isRequired
};

export default TamplateNavigation;
