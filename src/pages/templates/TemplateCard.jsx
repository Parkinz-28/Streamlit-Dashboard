import React from 'react';
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Delete, Edit, Info } from "@hitachivantara/uikit-react-icons";
import PropTypes from 'prop-types';
import {
    HvContainer,
    HvDropDownMenu,
    HvTooltip,
    HvTypography,
    HvEmptyState
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";

const nodeDataList = [
    { label: t("Edit"), id: 0, icon: <Edit /> },
    { label: t("Delete"), id: 1, icon: <Delete color={["acce3", "acce1"]} /> },
];

const useStyles = makeStyles((theme) => ({
    container: {
        display: "grid",
        gap: "12px",
        padding: "8px",
        justifyItems: "center",
        overflowY: "auto", // Ensure this is set
        maxHeight: "80vh",
        flex: 1,
        gridAutoRows: "min-content",
        alignContent: "start",
        gridTemplateColumns: "repeat(5, 1fr)", // Default for large screens

        // Media queries for responsiveness
        '@media (max-width: 1440px)': {
            gridTemplateColumns: "repeat(4, 1fr)",
        },
        '@media (max-width: 1200px)': {
            gridTemplateColumns: "repeat(4, 1fr)",
        },
        '@media (max-width: 992px)': {
            gridTemplateColumns: "repeat(3, 1fr)",
        },
        '@media (max-width: 768px)': {
            gridTemplateColumns: "repeat(2, 1fr)",
        },
        '@media (max-width: 576px)': {
            gridTemplateColumns: "repeat(1, 1fr)",
        },
    },
    templateMain: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "98%",
        height: "240px",
        backgroundColor: "white",
        borderRadius: "4px",
        position: "relative",
        flexDirection: "column"
    },
    templateIcon: {
        width: "90px",
        marginBottom: "50px"
    },
    privateFlag: {
        position: "absolute",
        paddingLeft: "5px",
        width: "50px",
        right: "8px",
        top: "8px",
        backgroundColor: theme.hv.palette.atmosphere.atmo4,
    },
    publicFlag: {
        position: "absolute",
        paddingLeft: "8px",
        width: "50px",
        right: "8px",
        top: "8px",
        backgroundColor: theme.hv.palette.semantic.sema7,
    },
    templateNameContainer: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        flexGrow: 1,
        width: "180px",
    },
    templateName: {
        wordBreak: "break-word",
        fontFamily: "Open Sans",
        fontWeight: "400",
        fontSize: "14px",
        lineHeight: "21px",
        marginTop: "4px",
    },
    partlyCompatible: {
        color: theme.hv.palette.accent.acce11,
        fontFamily: "Open Sans",
        fontSize: "10px",
        lineHeight: "13.62px",
        fontWeight: "600",
        marginBottom: "2px",
    },
    root: {
        position: "relative",
        top: "5px",
        "& .HvPanel-root": {
            width: "131px",
            paddingTop: "20px"
        },
    },
    tooltipValue: {
        maxHeight: "250px",
        overflow: "auto",
        position: "relative",
        top: "5px"
    },
    bottomSection: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        padding: "10px",
        position: "absolute",
        bottom: "8px",
        width: "calc(100% - 5px)",
    },
}));

const TemplateCard = ({ templateData, search, disabled, handleClick, handleToggle, editTemplatePopup, previousValueID, containerRef }) => {
    const classes = useStyles();

    // Extracting the ternary operation into a variable for better readability and to avoid sonar error
    const emptyStateComponent = search !== "" ? (
        <HvEmptyState
            title={`${t("YourSearch")} ${t("NotMatch")} `}
            icon={<Info />}
        />
    ) : null;

    return (
        <>
            {
                templateData?.length > 0
                    ? <HvContainer ref={containerRef} className={classes.container}>
                        {templateData?.map((data, index) => (
                            <HvContainer key={data?.id} className={classes.templateMain}>
                                <HvTypography className={
                                    data.is_public_template === false
                                        ? classes.privateFlag
                                        : classes.publicFlag
                                }>
                                    {data.is_public_template === false
                                        ? t("Private")
                                        : t("Public")}
                                </HvTypography>
                                <img className={classes.templateIcon} alt="" src={ICONS.TEMPLATEICON} />
                                <div className={classes.bottomSection}>
                                    <div className={classes.templateNameContainer}>
                                        {!data?.is_compatible && (
                                            <HvTypography
                                                variant="highlightText"
                                                className={classes.partlyCompatible}
                                            >
                                                {t("PartialyCompatible")}
                                            </HvTypography>
                                        )}
                                        <HvTypography
                                            variant="highlightText"
                                            className={classes.templateName}
                                        >
                                            {data?.template_name}
                                        </HvTypography>
                                    </div>
                                    <HvTooltip
                                        placement="right"
                                        className={classes.tooltipValue}
                                        title={<HvTypography>{data?.template_desc}</HvTypography>}
                                    >
                                        <img alt="" src={ICONS.INFO} />
                                    </HvTooltip>
                                    <HvDropDownMenu
                                        placement="left"
                                        classes={{ root: classes.root }}
                                        disablePortal
                                        dataList={nodeDataList}
                                        disabled={!disabled && data.is_public_template}
                                        expanded={
                                            editTemplatePopup === false &&
                                            previousValueID === index
                                        }
                                        onClick={(e, item) => {
                                            handleClick(e, item, data);
                                        }}
                                        onToggle={(e) => handleToggle(e, index)}
                                    />
                                </div>
                            </HvContainer>
                        ))}
                    </HvContainer>
                    : emptyStateComponent
            }
        </>
    );
};

TemplateCard.propTypes = {
    templateData: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.number.isRequired,
        is_public_template: PropTypes.bool.isRequired,
        is_compatible: PropTypes.bool,
        template_name: PropTypes.string.isRequired,
        template_desc: PropTypes.string
    })).isRequired,
    search: PropTypes.string.isRequired,
    disabled: PropTypes.bool,
    handleClick: PropTypes.func.isRequired,
    handleToggle: PropTypes.func.isRequired,
    editTemplatePopup: PropTypes.bool.isRequired,
    previousValueID: PropTypes.number,
    containerRef: PropTypes.oneOfType([
        PropTypes.func,
        PropTypes.shape({ current: PropTypes.instanceOf(Element) })
    ])
};

export default TemplateCard;
