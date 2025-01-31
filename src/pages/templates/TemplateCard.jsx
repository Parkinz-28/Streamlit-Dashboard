import React from 'react';
import { ICONS } from "@assets/icons/icons";
import { Delete, Edit, Info } from "@hitachivantara/uikit-react-icons";
import PropTypes from 'prop-types';
import {
    HvContainer,
    HvTooltip,
    HvTypography,
    HvEmptyState,
    theme,
} from "@hitachivantara/uikit-react-core";
import { t } from "i18next";
import {EDIT_TEMPLATE_POPUP, DELETE_TEMPLATE_POPUP, PENDING_VISIBILITY, PENDING_PUBLIC, PRIVATE, PENDING_APPROVAL } from '@core/constants';
import { HvDropDownMenuWrapper } from '@core/controls/Wrappers';
import { AccessData, AccessType } from '@core/controlAccessIds';
import useControlPermissionService from '@core/controls/useControlPermissionService';
import { css } from '@emotion/css';

const styles = {
    container: css({
        display: "grid",
        gap: "12px",
        padding: "8px !important",
        justifyItems: "center",
        overflowY: "auto", // Ensure this is set
        maxHeight: "75vh",
        flex: 1,
        gridAutoRows: "min-content",
        alignContent: "start",
        gridTemplateColumns: "repeat(5, 1fr)", // Default for large screens

        // Media queries for responsiveness
        '@media (max-width: 1440px)': {
            gridTemplateColumns: "repeat(4, 1fr)",
        },
        '@media (max-width: 1280px) and (max-height: 720px)': {
            gridTemplateColumns: "repeat(4, 1fr)",
            maxHeight: "65vh",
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
    }),
    templateMain: css({
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "98%",
        height: "240px",
        backgroundColor: "white",
        borderRadius: "4px",
        position: "relative",
        flexDirection: "column"
    }),
    templateIcon: css({
        width: "90px",
        marginBottom: "50px"
    }),
    privateFlag: css({
        position: "absolute",
        padding: "0px 10px",
        right: "8px",
        top: "8px",
        lineHeight: "18px",
        backgroundColor: theme.colors.atmo4,
    }),
    publicFlag: css({
        position: "absolute",
        padding: "0px 10px",
        right: "8px",
        top: "8px",
        lineHeight: "18px",
        backgroundColor: theme.colors.neutral_20,
    }),
    templateNameContainer: css({
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        flexGrow: 1,
        width: "180px",
    }),
    templateName: css({
        wordBreak: "break-word",
        fontFamily: "Open Sans",
        fontWeight: "400",
        fontSize: "14px",
        lineHeight: "21px",
        marginTop: "4px",
        paddingBottom: "5px"
    }),
    partlyCompatible: css({
        color: theme.colors.warning_120,
        fontFamily: "Open Sans",
        fontSize: "10px",
        lineHeight: "13.62px",
        fontWeight: "600",
        marginBottom: "2px",
    }),
    root: css({
        position: "relative",
        "& .HvPanel-root": {
            width: "131px",
            paddingTop: "20px"
        },
    }),
    tooltipValue: css({
        minWidth:"32px",
        maxHeight: "250px",
        overflow: "auto",
        position: "relative",
    }),
    bottomSection: css({
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        padding: "10px",
        position: "absolute",
        bottom: "0px",
        width: "calc(100% - 5px)",
    }),
};

const TemplateCard = ({ templateData, search, handleClick, handleToggle, editTemplatePopup, previousValueID, containerRef }) => {
    const classes = styles;

    // Extracting the ternary operation into a variable for better readability and to avoid sonar error
    const emptyStateComponent = search !== "" ? (
        <HvEmptyState
            title={t("Global.NoResultMessage")}
            icon={<Info />}
        />
    ) : null;
    const { userRolePermissions } =  useControlPermissionService();
    const { isStandard, isAdministrator } = userRolePermissions;
    const nodeDataList = (value)=>{
        const deleteOption = { label: t("Global.Delete"), id: DELETE_TEMPLATE_POPUP, icon: <Delete color={["brand", "secondary"]} /> }
        const result = [{ label: t("Global.Edit"), id: EDIT_TEMPLATE_POPUP, icon: <Edit /> }]
        const isPendingWithAdmin = isAdministrator &&  value?.template_visibility_request_status === PENDING_APPROVAL;
        if (!isPendingWithAdmin){
          return [...result,deleteOption]
        }
        return result;
      }
    const isCreator = (status) =>{
      return status === PENDING_PUBLIC || status === PRIVATE
    }
    return (
        <>
            {
                templateData?.length > 0
                    ? <HvContainer ref={containerRef} className={classes.container}>
                        {templateData?.map((data, index) => (
                            <HvContainer key={data?.template_id} className={classes.templateMain} id={"templateCard-"+ index}>
                                <HvTypography 
                                id = {"template-flag-"+ index}
                                className={
                                    PENDING_VISIBILITY.includes(data.status)
                                        ? classes.privateFlag
                                        : classes.publicFlag
                                }>
                                    {data.status}
                                </HvTypography>
                                <img className={classes.templateIcon} alt="" src={ICONS.TEMPLATEICON} />
                                <div className={classes.bottomSection}>
                                    <div className={classes.templateNameContainer}>
                                        <HvTypography
                                            id={"template-title-"+ index}
                                            variant="label"
                                            className={classes.templateName}
                                        >
                                            {data?.template_name}
                                        </HvTypography>
                                    </div>
                                    <div>
                                    <HvTooltip
                                        id={"template-desctiption-"+ index}
                                        placement="right"
                                        className={classes.tooltipValue}
                                        title={<HvTypography>{data?.template_desc}</HvTypography>}
                                    >
                                        <img id={"template-infoicon-"+ index} alt="" src={ICONS.INFO} />
                                    </HvTooltip>
                                    </div>
                                    <HvDropDownMenuWrapper {...AccessData.templateMoreOption} accessType={AccessType.visibility}
                                        orAccess={(isStandard && isCreator(data?.status))}
                                        placement="left"
                                        classes={{ root: classes.root }}
                                        disablePortal
                                        dataList={nodeDataList(data)}
                                        id = {"template-dropdownmenu-"+ index}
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
