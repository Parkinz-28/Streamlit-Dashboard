import React from "react";
import { HvGrid, HvTypography, HvButton, HvBadge, HvPanel } from "@hitachivantara/uikit-react-core";
import { makeStyles, useTheme } from "@mui/styles";
import { useTranslation } from 'react-i18next';
import PropTypes from "prop-types";
import { ArchiveNew, Add, Down } from "@hitachivantara/uikit-react-icons";
import useDataModel from "./useDataModel";
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";
import DataModelTableView from "./dataModelTable/DataModelTableView";
import { ICONS } from "../../assets/icons/icons";
import { defaultAppStyles } from "../../core/themes/defaultAppStyles";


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
    accordionRoot: {
        borderLeft: 0
    },
    accordionHeader: {
        margin: "0 !important",
    },
    gapContent: {
        "&> div": {
            borderLeft: `10px solid ${theme.hv.palette.atmosphere.atmo2}`
        },
        "& .MuiCollapse-entered": {
            borderLeft: 0,
            paddingLeft: 0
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
    accordionContainerParent: {
        overflow: "hidden"
    },
    accordionDetails: {
        border: 0
    }
}));


const getAccordion = (getFilterData, data, classes, t, appStyles, props, borderIndex) => {
    return (
        <>
            {getFilterData(data, 'Group').map((groupItem, index) => {
                return (
                    <div>
                        <Accordion className={[classes.accordionHeader, borderIndex ? classes.gapContent : 'no-gape'].join(' ')} classes={{
                            root: classes.accordionRoot
                        }}>
                            <AccordionSummary
                                expandIcon={<Down />}
                                aria-controls="panel1bh-content"
                                id={"panel1bh-header" + [index]}
                                className={classes.accordionContainer}
                            >
                                <HvGrid container spacing={0}>
                                    <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}>
                                        <HvTypography className={classes.groupTitle}> {groupItem.displayName}</HvTypography>
                                    </HvGrid>
                                    <HvGrid item xs={2} sm={2} md={6} lg={6} xl={6}>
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
                                                   onClick={(e)=>{props.handleCreateParameter();e.stopPropagation()}}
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
            <DataModelTableView tableData={getFilterData(data, 'Parameter')} />
        </>
    );
}

function DataModelView(props) {
    const classes = useStyles();
    const { t } = useTranslation();
    const appStyles = defaultAppStyles();

    const { modelData } = props;
    const { getFilterData, processObjectToArray } = useDataModel(props);
    const _modelData = processObjectToArray(modelData);
    

    return (
        <div className={classes.accordionContainerParent}> {_modelData.length ? getAccordion(getFilterData, _modelData, classes, t, appStyles, props, 0) : <div>
            <HvPanel className={classes.groupPanelCss}>
                <div className={classes.parametersPanelCss}>
                    <img className={classes.imagePadding} src={ICONS.DOC} />
                    <HvTypography className={classes.textPadding} variant="disabledText" >
                        {t('NoResourceLabel')}
                    </HvTypography>
                </div>
            </HvPanel>
        </div>}</div>
    );
}

DataModelView.propTypes = {
    newGroupName: PropTypes.string,
    handleCreateParameter: PropTypes.func,
}

DataModelView.defaultProps = {

}

export default DataModelView;
