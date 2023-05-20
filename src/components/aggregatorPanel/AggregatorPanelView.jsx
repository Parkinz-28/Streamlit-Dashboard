
import {
  HvAvatar, HvLoading, HvDialogTitle,
  HvTooltip, HvTypography, HvButton,
  HvPanel, HvListItem, HvListContainer,
  HvInput, HvBanner, HvOverflowTooltip
} from "@hitachivantara/uikit-react-core";
import useAggregatorPanel from "./useAggregatorPanel";
import { Close, Deploy, CompletedStep } from "@hitachivantara/uikit-react-icons"
import { makeStyles, useTheme } from "@mui/styles";
import PropTypes from "prop-types";
import Divider from '@mui/material/Divider';
import { ICONS } from "../../assets/icons/icons";
import { OUTPUT, FLOAT, PARAMETER, INPUT } from "../../core/constants";
import { useTranslation } from 'react-i18next';
import DataBindingView from "components/dataModel/dataBinding/DataBindingView";
import PublishDialogView from "./Dialogs/PublishModel/PublishDialogView";
import DataModelTable from "components/dataModel/DataModelTable";
import { setSaveDraftAggregator } from "../../pages/workflowManagement/useWorkspaceManagementSlice";
import { useSelector, useDispatch } from 'react-redux';

const useStyles = makeStyles((theme) => ({
  wrapper: {
    width: "500px",
    backgroundColor: "#FBFCFC",
    borderTop: `1px solid ${theme.hv.palette.accent.acce7}`,
    borderLeft: `3px solid ${theme.hv.palette.semantic.sema1}`
  },
  headerAndButton: {
    display: "flex",
    marginBottom: "10px",
    justifyContent: "space-between"
  },
  buttonMargin: {
    margin: "auto"
  },
  textWidth: {
    width: "63%"
  },
  listContainer: {
    width: "496px",
    padding: 0,
    overflowY: "scroll",
    height: "calc(100vh - 200px)"
  },
  listItem: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    padding: 0,
    margin: "10px 0"
  },
  listText: {
    width: "40%",
    paddingLeft: "5px"
  },
  updateInformationMsg: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  updateInformation: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: '#DFECD1',
    marginLeft: 15,
    marginRight: 15,
    padding: "7px",
    marginBottom: "20px"
  },
  releaseNoteInfo: {
    marginLeft: 10,
    marginBottom: 20,
    marginTop: 15
  },
  buttonBack: {
    backgroundColor: theme.hv.palette.semantic.sema1,
    "&:hover": {
      backgroundColor: theme.hv.palette.semantic.sema1,
    }
  },
  outputArea: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    marginLeft: 5,
    position: "relative",
    top: 8,
  },
  bindingButton: {
    padding: 0,
    width: "30px",
    minWidth: "auto"
  },
  inputEditIconStyle: {
    cursor: 'pointer',
    visibility: 'hidden',
    "&:hover": {
      visibility: "visible",
    }
  },
  bindingBackground: {
    display: "flex",
    alignItems: "center",
    height: 31,
    width: 177,
    justifyContent: "right",
    background: theme.hv.palette.semantic.sema7,
  },
  bindingBtnStyle: {
    borderLeft: `1px solid ${theme.hv.palette.atmosphere.atmo4}`,
    textDecoration: "none",
    height: 32,
    display: "flex",
    alignContent: "center",
    flexWrap: "wrap",
    paddingLeft: 5,
    fontSize: "small",
    flex: "auto"
  },
  bindingStyle: {
    textDecoration: "none",
    paddingRight: 40,
    fontSize: "small",
    textAlign: "right",
    width: 150,
  },
  rightBase: {
    display: "flex",
    justifyContent: 'flex-end',
    height: "32px",
    alignItems: 'center',
    margin: "5px 0",
    padding: "16px 0",
    "&[data-error='true']": {
      background: theme.hv.palette.semantic.sema9,
      "& .HvBaseDropdown-header": {
        backgroundColor: theme.hv.palette.semantic.sema9,
      },
      "& .HvBaseInput-inputRoot": {
        backgroundColor: theme.hv.palette.semantic.sema9,
      }
    },
    "&[data-error='false']": {
      "&:hover": {
        cursor: "pointer",
        background: theme.hv.palette.atmosphere.atmo3
      }
    }
  },
  loader: {
    height: "100%"
  },
}));

const AggregatorPanelView = (props) => {
  const classes = useStyles();

  const { checkError, showError, setShowError, inputData, setInputData, isLoading, workSpaceSliceInfo,
    handlePublishClick, setPublishDialog, openPublishDialog, modelData, validateErrors, hidePopper, setHidePopper,
    loadingInOut, setErrorCounter, errorCounter, isVectorValidationRequired, inputMetaData, setInputMetaData, onScroll, closePublish} = useAggregatorPanel(props);

  const parameterName = props.parameterName;
  const { t } = useTranslation();
  const dispatch = useDispatch();
  return (
    <div className={classes.wrapper}>
      <div className={classes.headerAndButton}>
        <HvDialogTitle id="min-max-title" className={classes.textWidth} customIcon={<img src={ICONS.STUDYINPUT} />}>
          {t("studyoutput")}
        </HvDialogTitle>
        {!props.isProjectArchived && <HvButton startIcon={<Deploy color={'atmo1'} />} className={[classes.buttonMargin, classes.buttonBack]} category="primary" aria-label="Play" onClick={() => handlePublishClick()}>
        {t("Publish")}
        </HvButton>}
        < HvButton className={classes.buttonMargin} icon aria-label="Close" id="Close" onClick={(e) => props.setAggregatorPanel(false)}>
          <Close />
        </HvButton>
      </div>
      {false && <div className={classes.updateInformation}>
        <div className={classes.updateInformationMsg}>
          <CompletedStep />
          <HvTypography>{t("newDataavailable")}</HvTypography>
        </div>
      </div>}
      <Divider className={classes.divider}></Divider>
      <HvPanel className={classes.listContainer}>
        {(!loadingInOut && !isLoading) ? <DataModelTable
          modelData={modelData.input}
          nodes={props.nodes}
          type={INPUT}
          workspaceId={props.workspaceId}
          checkError={checkError} 
          setShowError={setShowError} 
          showError={showError}
          isProjectArchived={props.isProjectArchived}
          executionStatus={'Initiated'}
          publish={true}
          setdata={setInputData}
          setIsDirty={props.setIsDirty}
          isDirty={props.isDirty}
          errorCounter={errorCounter} 
          setErrorCounter={setErrorCounter}
          dataBindingNodes={props.dataBindingNodes}
          isVectorValidationRequired={isVectorValidationRequired} 
          setInputMetaData={setInputMetaData} 
          inputMetaData={inputMetaData} 
          validateErrors={validateErrors}
          aggregatorPanel={true}/>
          : (<HvLoading className={classes.loader} />)}

      </HvPanel>
      {/* {openPublishDialog && <PublishDialogView openPublishDialog={openPublishDialog} setPublishDialog={setPublishDialog} closeDialog={closePublish} />} */}
    </div>
  );
};


export default AggregatorPanelView; 