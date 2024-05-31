import React from "react";
import useHarmonicsOutputDataModel from "./useHarmonicsOutputDataModel";
import { useTranslation } from "react-i18next";
import { HvTypography } from "@hitachivantara/uikit-react-core";
import { taskExecutionStatus } from "@core/enums";
import { makeStyles } from "@mui/styles";
import { ICONS } from "@assets/icons/icons";
import { Doc } from "@hitachivantara/uikit-react-icons";
import { HvLoading } from "@hitachivantara/uikit-react-core";
import { MAT_FILES } from "@core/constants";

const useStyles = makeStyles((theme) => ({
    contentStyle: {
      marginTop: 30,
      marginLeft: 300,
      fontWeight: "200" 
     },
     buttonStyle: {
        marginTop: 90,
        marginLeft: 320,
        border: `1px solid ${theme.hv.palette.accent.acce6}`,
        borderRadius: "2px"
    },
    iconStyle: {
        marginTop: 70,
        marginLeft: 360   
    },
    buttonTextStyles: {
        color: theme.hv.palette.accent.acce8,
    },
    panelstyle: {
        marginTop: 200,
        marginLeft: 360
    },
    panelButtonstyle: {
        marginTop: 30,
        marginLeft: 310,
        border: `1px solid ${theme.hv.palette.accent.acce6}`,
        borderRadius: "2px"
    },
    fileNameDisplay: {
      borderBottom: `1px solid ${theme.hv.palette.atmosphere.atmo2}`,
      height: '32px',
      padding: '5px 0 5px 6px',
      display: 'flex',
      alignItems: 'center'
    },
    loader: {
      width: 500,
      height: 130,
    },
    fileName: {
      paddingRight: '10px',
      borderRight: `1px solid ${theme.hv.palette.accent.acce1}`
    },
    fileSize: {
      paddingLeft:'10px'
    }
  }));

function HarmonicsOutputDataModel(props) {
  const classes = useStyles();
  const {
    numberOfFiles,
    assetList,
    isLoading
  } = useHarmonicsOutputDataModel(props);
  const { t } = useTranslation();

  const isCalculated = props.executionStatus === taskExecutionStatus.New || props.executionStatus === taskExecutionStatus.NotSaved || 
  props.executionStatus === taskExecutionStatus.Uninitialized || props.executionStatus === taskExecutionStatus.Draft || 
  props.executionStatus === taskExecutionStatus.CopiedNotSaved || props.executionStatus === taskExecutionStatus.Initiated || 
  props.executionStatus === taskExecutionStatus.Queued || props.executionStatus === taskExecutionStatus.FailedToInitiate || 
  props.executionStatus === taskExecutionStatus.Calculating || props.executionStatus === taskExecutionStatus.Cancelled

  const fileNames = assetList?.filter(item => item?.fileName?.endsWith(MAT_FILES));
  const MultipleFiles = numberOfFiles === 0 ? t('SingleFile') :t('MoreFileFiles');
  const displayFileCount = numberOfFiles !== undefined ? `(${numberOfFiles} ${MultipleFiles})` : '';
  const calculateGenerateAssetText = t("CalculateToGenerateAssets");
  return (
    <>
    {isCalculated ? ( 
      <div>
         <img alt="doc-img" className={`${props.panelToggle ? classes.panelstyle : classes.iconStyle}`} src={ICONS.DOC} />
         <HvTypography variant="disabledText" className={classes.contentStyle}>
          {
            isNaN(numberOfFiles) ? calculateGenerateAssetText : `${calculateGenerateAssetText} ${displayFileCount}`
          }
          </HvTypography>
      </div>) : 
      <div >           
         {!isLoading ? fileNames?.map((fileDetails) => (
          <div className={classes.fileNameDisplay} key={fileDetails.id}>
            <Doc />
            <div className={classes.fileName}>{fileDetails?.fileName}</div>
            <div className={classes.fileSize}>{fileDetails?.fileSize}</div>
            </div>
         )) : <HvLoading className={classes.loader} />}
      </div> }
    </>
  );
}

export default React.memo(HarmonicsOutputDataModel);
