import React from "react";
import { makeStyles } from "@mui/styles";
import {useState} from "react";

const IntAggNode = (props) => {
    const useStyles = makeStyles((theme) => ({
        leftButtonMainConntainer: {
            textAlign: "center",
            width: "60px",
            fontSize: "11px",
            fontWeight: "600",
            lineHeight: "14px",
            fontFamily: "Open Sans",
            position: "absolute",
            cursor: "pointer",
            zIndex: 99,
            top: "40%",
        },

        leftButtonCommonStyle: {
            width: "60px",
            height: "60px",
            borderTopRightRadius: "5px",
            borderBottomRightRadius: "3px",
            marginTop: "8px",
            backgroundColor:  theme.hv.palette.semantic.sema3 ,
            boxShadow: props?.selected &&  "rgb(249, 200, 70, 0.5) 0px 0px 0px 8px",
            "&:hover": {
                backgroundColor: theme.hv.palette.semantic.hover.sema3,
            },
        },
        leftLatestButtonCommonStyle: {
            width: "60px",
            height: "60px",
            borderTopRightRadius: "5px",
            borderBottomRightRadius: "3px",
            marginTop: "8px",
            backgroundColor: theme.hv.palette.semantic.sema1,
             boxShadow: props?.selected && "rgb(60, 132, 13, 0.5) 0px 0px 0px 8px",
            "&:hover": {
                backgroundColor:  theme.hv.palette.semantic.hover.sema1,
            },
        },

        rightButtonMainConntainer: {
            textAlign: "center",
            width: "60px",
            fontSize: "11px",
            fontWeight: "600",
            lineHeight: "14px",
            fontFamily: "Open Sans",
            cursor: "pointer",
            zIndex: 99,
            top: "40%",
            position: "absolute",
            right: "0"
        },

        rightButtonCommonStyle: {
            width: "60px",
            height: "60px",
            borderTopLeftRadius: "5px",
            borderBottomLeftRadius: "3px",
            marginTop: "8px",
            backgroundColor: `${props?.dataChanged ? theme.hv.palette.semantic.sema3 : theme.hv.palette.semantic.sema1}`,
            boxShadow: `${props?.selected && props?.dataChanged === true
                ?
                "rgb(249, 200, 70, 0.5) 0px 0px 0px 8px"
                :
                props?.selected && props?.dataChanged === false
                    ?
                    "rgb(60, 132, 13, 0.5) 0px 0px 0px 8px"
                    :
                    ""
                }`,
            "&:hover": {
                backgroundColor: `${props?.dataChanged ? theme.hv.palette.semantic.hover.sema3 : theme.hv.palette.semantic.hover.sema1}`,
            },
        },
    }))


    const classes = useStyles();

    const commonSvgComp = (
        <>
            <svg width="60" height="61" viewBox="0 0 60 61" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fill-rule="evenodd" clip-rule="evenodd" d="M20.6918 31.665L18.3148 34.042L19.6406 35.3678L24.281 30.7275L19.6407 26.0871L18.3148 27.413L20.6918 29.79L13.1253 29.79L13.1253 31.665L20.6918 31.665Z"
                    fill="#FBFCFC"
                />
                <path fill-rule="evenodd" clip-rule="evenodd" d="M22.5 21.125H37.5C38.5355 21.125 39.375 21.9645 39.375 23V38C39.375 39.0355 38.5355 39.875 37.5 39.875H22.5C21.4645 39.875 20.625 39.0355 20.625 38H18.75C18.75 40.0711 20.4289 41.75 22.5 41.75H37.5C39.5711 41.75 41.25 40.0711 41.25 38V23C41.25 20.9289 39.5711 19.25 37.5 19.25H22.5C20.4289 19.25 18.75 20.9289 18.75 23H20.625C20.625 21.9645 21.4645 21.125 22.5 21.125Z"
                    fill="#FBFCFC"
                />
                <path d="M28.125 25.8125H35.625V27.6875H28.125V25.8125Z" fill="#FBFCFC" />
                <path d="M28.125 29.5625H35.625V31.4375H28.125V29.5625Z" fill="#FBFCFC" />
                <path d="M28.125 33.3125H33.75V35.1875H28.125V33.3125Z" fill="#FBFCFC" />
            </svg>
        </>
    )

    const rightSideButton = (
        <>
            <div className={classes.rightButtonCommonStyle} onClick={() => props.buttonClick() }>
                {commonSvgComp}
            </div>
            <p>{props?.studyName}</p>
        </>
    )

    return (
        <>{
            props.selectedSide === "left"
                ?
                <div className={classes.leftButtonMainConntainer}>
                    {Object.keys(props.resourceData).length !== 0 && Object.values(props.resourceData.fn_list_of_available_study_integrator).map((data, index) => (
                        <>
                            <div className={data?.is_latest ? classes.leftLatestButtonCommonStyle : classes.leftButtonCommonStyle} onClick={()=>{props.handleOpenIntregtorDrawer(data)}}>
                                {commonSvgComp}
                            </div>
                            <p>{data?.study_name}</p>
                        </>
                    ))}
                </div>
                :
                props.selectedSide === "right"
                    ?
                    <div className={classes.rightButtonMainConntainer}>
                        {rightSideButton}
                    </div>
                    :
                    ""
        }
        </>
    );
};

export default IntAggNode;
