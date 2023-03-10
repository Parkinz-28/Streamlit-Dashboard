import React from "react";
import { HvGrid, HvTypography, HvButton, HvBadge, HvPanel } from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import { ArchiveNew, Add, Down } from "@hitachivantara/uikit-react-icons";
import useDataModelParameters from "./useDataModelParameters";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import DataModelParametersTableView from "./dataModelParametersTable/DataModelParametersTableView";
import { ICONS } from "../../../../../../../assets/icons/icons";
import { defaultAppStyles } from "../../../../../../../core/themes/defaultAppStyles";


const useStyles = makeStyles((theme) => ({
    accordionContainer: {
        width: "100%",
        maxHeight: "32px",
        minHeight: "32px !important",
        margin: "0",
        backgroundColor: theme.hv.palette.atmosphere.atmo2,
        flexDirection: 'row-reverse',
        borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
        "&:hover": {
            "& $rightBase": {
                visibility: "visible",
            },
        },
        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
            transform: 'rotate(180deg)',
        },
        '& .MuiAccordionSummary-content': {
            marginLeft: theme.spacing(1),
            display: "flow-root",
        },
    },
    rightBase: { display: "flex", justifyContent: 'flex-end', visibility: "hidden", },
    tableRowStyles: {
        "& .HvTableCell-variantCheckbox": {
            borderRight: "none",
        },
    },
    dataAccordionTable: {
        padding: "0",
    },
    groupTitle: {
        marginTop: "7px"

    },
    "&  .MuiAccordion-root .MuiAccordion-rounded .Mui-expanded": {
        marginBottom: "0px"
    },
    accordionHeader: {
        margin: "0 !important",
    },
    gapContent: {
        "&> div": {
            borderLeft: `10px solid ${theme.hv.palette.atmosphere.atmo2}`,
        }
    },
    imagePadding: {
        padding: '15px'
    },
    groupPanelCss: {
        borderRadius: "0px",
        marginLeft: "1px",
        borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    },
    content: {
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        textAlign: "center",
        overflow: "hidden"
    },
    textPadding: {
        padding: '10px',
        textTransform: "uppercase",
    },
    parametersPanelCss: {
        padding: "25% 0% ",
        backgroundColor: theme.hv.palette.atmosphere.atmo1,
        textAlign: "center",
        overflow: "hidden"
    },
}));


const getAccordion = (getFilterData, data, classes, t, appStyles, props, borderIndex) => {
    return (
        <>
            {getFilterData(data, 'Group').map(groupItem => {
                return (
                    <div style={{}}>
                        <Accordion className={[classes.accordionHeader, borderIndex ? classes.gapContent : 'no-gape'].join(' ')}>
                            <AccordionSummary
                                expandIcon={<Down />}
                                aria-controls="panel1bh-content"
                                id="panel1bh-header"
                                className={classes.accordionContainer}
                            >
                                <HvGrid container spacing={0}>
                                    <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}>
                                        <HvTypography className={classes.groupTitle}> {groupItem.name}</HvTypography>
                                    </HvGrid>
                                    <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}>
                                        <div className={classes.rightBase}>
                                            <HvButton id="addDataGroup" icon category="ghost" onClick={(e) => { props.handleCreateNewGroup(); e.stopPropagation() }}>
                                                <HvBadge icon={<ArchiveNew />} />
                                            </HvButton>
                                            <HvButton id="addParam" icon category="ghost" onClick={(e) => { props.handleCreateParameter(); e.stopPropagation() }}>
                                                <HvBadge icon={<Add />} />
                                            </HvButton>
                                        </div>
                                    </HvGrid>
                                </HvGrid>
                            </AccordionSummary>
                            <AccordionDetails className={classes.dataAccordionTable}>
                                {groupItem.nodes.length ? getAccordion(getFilterData, groupItem.nodes, classes, t, appStyles, props, borderIndex + 1) : <div>
                                    <HvPanel className={classes.groupPanelCss}>
                                        <div className={classes.content}>
                                            <img className={classes.imagePadding} src={ICONS.DOC} />
                                            <HvTypography className={classes.textPadding} variant="disabledText" >
                                                {t('NoResourceLabel')}
                                            </HvTypography>
                                            <div className={appStyles.secondaryLayoutBtn}>
                                                <HvButton
                                                    startIcon={<Add />}
                                                    category="secondary"
                                                    onClick={(e) => { props.handleCreateParameter(); e.stopPropagation() }}
                                                >
                                                    {" "}
                                                    {t('NewParameter')}
                                                </HvButton>
                                            </div>
                                        </div>
                                    </HvPanel>
                                </div>}
                            </AccordionDetails>
                        </Accordion>
                    </div>
                )
            })}
            <DataModelParametersTableView tableData={getFilterData(data, 'Param')} />
        </>
    );
}

function DataModelParametersView(props) {
    const classes = useStyles();
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();

    const { modelData } = props;

    const { getFilterData } = useDataModelParameters(props);

    return (
        <div> {modelData.length ? getAccordion(getFilterData, modelData, classes, t, appStyles, props, 0) : <div>
            <HvPanel className={classes.groupPanelCss}>
                <div className={classes.parametersPanelCss}>
                    <img className={classes.imagePadding} src={ICONS.DOC} />
                    <HvTypography className={classes.textPadding} variant="disabledText" >
                        {t('NoResourceLabel')}
                    </HvTypography>
                    <div className={appStyles.secondaryLayoutBtn}>
                        <HvButton
                            startIcon={<Add />}
                            category="secondary"
                            onClick={props.handleCreateParameter}
                        >
                            {" "}
                            {t('NewParameter')}
                        </HvButton>
                    </div>
                </div>
            </HvPanel>
        </div>}</div>
    );
}

DataModelParametersView.propTypes = {
    newGroupName: PropTypes.string,
    handleCreateParameter: PropTypes.func,
}

DataModelParametersView.defaultProps = {

}

export default DataModelParametersView;
